// Agnes Khan's balance readout: plays whole careers with the bot and says how far her rival got, where
// Heresy and the goddesses ended up, and which endings came out.
//   node tools/khan-sim.mjs [games=8] [--from=0] [--strong] [--random] [--oath=luft] [--god=darley] [--obey=0.6]
//                           [--difficulty=standard] [--trace] [--jobs=6]
// Splits itself over --jobs processes, so a batch finishes in about a minute.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (k, d) => (args.find((a) => a.startsWith(`--${k}=`)) || `--${k}=${d}`).split('=')[1];
const N = parseInt(args.find((a) => /^\d+$/.test(a)) || '8', 10);
const JOBS = Math.min(N, parseInt(opt('jobs', '6'), 10));
const FROM = parseInt(opt('from', '0'), 10);

if (!args.includes('--child') && JOBS > 1) {
  const rest = args.filter((a) => !/^\d+$/.test(a) && !a.startsWith('--from=') && !a.startsWith('--jobs='));
  const outs = await Promise.all(Array.from({ length: JOBS }, (_, j) => new Promise((resolve) => {
    const n = Math.floor(N / JOBS) + (j < N % JOBS ? 1 : 0);
    const from = FROM + j * Math.floor(N / JOBS) + Math.min(j, N % JOBS);
    const p = spawn(process.execPath, [fileURLToPath(import.meta.url), String(n), `--from=${from}`, '--child', ...rest]);
    let out = '';
    p.stdout.on('data', (d) => { out += d; });
    p.stderr.on('data', (d) => process.stderr.write(d));
    p.on('close', (code) => { if (code) process.exitCode = 1; resolve(out); });
  })));
  const rows = [];
  for (const o of outs) for (const l of o.split('\n')) { if (l.startsWith('ROW ')) rows.push(JSON.parse(l.slice(4))); else if (l.trim()) console.log(l); }
  report(rows);
} else {
  const { buildContent } = await import('../js/content/index.js');
  const { Game } = await import('../js/engine/game.js');
  const { runGame } = await import('../js/engine/flow.js');
  const { BotIO, mulberry } = await import('./bot.mjs');
  const content = buildContent();
  const rows = [];
  for (let i = FROM; i < FROM + N; i++) {
    const seed = 1000 + i * 7919;
    const game = Game.create(content, 'agnes_khan', seed, { difficulty: opt('difficulty', 'standard') });
    const o = { strong: args.includes('--strong'), random: args.includes('--random'), oath: opt('oath', '') || null, god: opt('god', '') || null };
    if (opt('obey', '')) o.obey = Number(opt('obey', ''));
    const io = new BotIO(game, mulberry(seed ^ 0xabcdef), o);
    const trace = [];
    const cp = io.checkpoint.bind(io);
    io.checkpoint = async () => {
      await cp();
      const s = game.state;
      if (s.time.step === 'hub' && s.absTurn % 6 === 0 && trace.at(-1)?.abs !== s.absTurn) {
        const r = s.kh?.push?.[s.flags.oath];
        trace.push({ abs: s.absTurn, her: Math.round(s.m.heresy), d: Math.round(s.m.gDarley), g: Math.round(s.m.gGodolphin), b: Math.round(s.m.gByerley), hate: s.flags.oath ? game.bond(s.flags.oath).rivalry : 0, drive: r ? +r.drive.toFixed(3) : 0, strain: r ? Math.round(r.strain) : 0, rank: s.flags.oathRank ?? null, tr: Math.round(s.flags.trouble || 0) });
      }
    };
    try { await runGame(game, io); } catch (e) { console.log(`✖ seed ${seed} at ${game.dateShort()} [${game.state.time.phase}/${game.state.time.step}]: ${e.stack}`); process.exitCode = 1; continue; }
    const s = game.state;
    const row = { war: s.flags.warAt != null ? `from ${2002 + Math.floor(s.flags.warAt / 24)}/${Math.floor((s.flags.warAt % 24) / 2) + 1} faith ${s.flags.warFaith} fell ${s.flags.warFell} judged ${s.flags.warJudged}` : null, seed, end: s.ending, at: game.dateShort(), abs: s.absTurn, oath: s.flags.oath, best: s.flags.oathBest ?? null, beat: ['providence', 'opera', 'manowar', 'venus', 'konig'].map((x) => s.flags[`beat_${x}`] || 0).join('/'), broke: s.flags.oathBroken || 0, y2: `${s.flags.rosebudEnd}/${s.flags.sunriseEnd}`, status: s.career.status, wins: io.stats.wins, races: io.stats.races, her: Math.round(s.m.heresy), g: [s.m.gDarley, s.m.gGodolphin, s.m.gByerley].map(Math.round), ob: s.kh?.obeyed, ig: s.kh?.ignored, trace: args.includes('--trace') ? trace : null, stats: s.stats };
    rows.push(row);
    if (args.includes('--child')) console.log(`ROW ${JSON.stringify(row)}`);
  }
  if (!args.includes('--child')) report(rows);
}

function report(rows) {
  rows.sort((a, b) => a.seed - b.seed);
  for (const r of rows) {
    console.log(`${String(r.seed).padEnd(7)} ${String(r.end).padEnd(24)} ${r.at}  oath ${String(r.oath).padEnd(7)} best #${r.best}  beat ${r.beat}  broke ${r.broke}  2002 ${r.y2}${r.war ? `  war ${r.war}` : ''}  ${r.status} ${r.wins}/${r.races}  heresy ${r.her}  gods ${r.g.join('/')}  obey ${r.ob}/${r.ig}`);
    if (r.trace) for (const t of r.trace) console.log(`    ${String(t.abs).padStart(3)}  heresy ${t.her}  gods ${t.d}/${t.g}/${t.b}  hate ${t.hate} drive ${t.drive} strain ${t.strain} rank ${t.rank} trouble ${t.tr}`);
  }
  const n = {};
  for (const r of rows) n[r.end] = (n[r.end] || 0) + 1;
  console.log(rows.length, 'games:', Object.entries(n).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · '));
}
