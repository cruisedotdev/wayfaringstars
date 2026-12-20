// Disc tool. Run: node tools/disc.mjs <command> <file> [options]
//   check <disc.json|.wayfarer>          validate (structure, compile, full checker)
//   pack <disc.json> [out.wayfarer]     zip a disc.json (plus assets/ next to it, if any)
//   unpack <file.wayfarer> [outDir]     write manifest.json, disc.json and assets/
//   play <disc.json|.wayfarer> [--seed=N] [--games=N] [--strong] [--verbose]
//                                        bot-play the disc headless to an ending
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { buildContent } from '../js/content/index.js';
import { readDisc, writeDisc, validateDisc } from '../js/disc/io.js';
import { traceIssue, traceLine } from '../js/disc/trace.js';
import { compileDisc, discPathId } from '../js/disc/compile.js';
import { Game } from '../js/engine/game.js';
import { runGame } from '../js/engine/flow.js';
import { BotIO, mulberry } from './bot.mjs';

const [cmd, file, ...rest] = process.argv.slice(2);
const opt = Object.fromEntries(rest.filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
const pos = rest.filter((a) => !a.startsWith('--'));
if (!cmd || !file) { console.log(readFileSync(new URL(import.meta.url)).toString().split('\n').slice(0, 7).join('\n')); process.exit(1); }

async function load(f) {
  if (f.endsWith('.json')) {
    const assets = new Map();
    const dir = join(dirname(f), 'assets');
    if (existsSync(dir)) for (const n of readdirSync(dir)) assets.set(`assets/${n}`, new Uint8Array(readFileSync(join(dir, n))));
    return { disc: JSON.parse(readFileSync(f, 'utf8')), assets };
  }
  return readDisc(new Uint8Array(readFileSync(f)));
}

const base = buildContent();
const { disc, assets, manifest } = await load(file);

if (cmd === 'check') {
  const { errors, warnings, world } = validateDisc(disc, base);
  if (world) console.log(`Compiled "${disc.meta.title}": ${world.events.length} events (${world.paths[discPathId(disc)].events.length} its own), ${Object.keys(world.cast).length} characters, ${Object.keys(world.calendar.byId).length} races.`);
  // Each issue with its trace: where in the disc it comes from (js/disc/trace.js).
  const show = (tag, x) => { const t = traceIssue(x, disc); console.log(`  ${tag} ${x.where}: ${x.msg}\n        ↳ ${traceLine(t)}${t.stage ? `  · ${t.stage}` : ''}`); };
  for (const w of warnings) show('warn ', w);
  for (const e of errors) show('ERROR', e);
  console.log(errors.length ? `\n${errors.length} error(s), ${warnings.length} warning(s).` : `\nOK — ${warnings.length} warning(s).`);
  process.exitCode = errors.length ? 1 : 0;
} else if (cmd === 'pack') {
  const out = pos[0] || file.replace(/\.json$/, '.wayfarer');
  const bytes = await writeDisc(disc, assets);
  writeFileSync(out, bytes);
  console.log(`${out}: ${bytes.length} bytes, ${assets.size} asset(s).`);
} else if (cmd === 'unpack') {
  const out = pos[0] || basename(file).replace(/\.wayfarer$/, '');
  mkdirSync(join(out, 'assets'), { recursive: true });
  writeFileSync(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2));
  writeFileSync(join(out, 'disc.json'), JSON.stringify(disc, null, 2));
  for (const [name, data] of assets) writeFileSync(join(out, name), data);
  console.log(`${out}/: disc.json, manifest.json, ${assets.size} asset(s).`);
} else if (cmd === 'play') {
  const world = compileDisc(disc, base);
  const games = Number(opt.games || 1);
  const seed0 = Number(opt.seed || 1);
  for (let i = 0; i < games; i++) {
    const seed = seed0 + i;
    const saved = Math.random;
    Math.random = mulberry(seed * 7919);
    try {
      const game = Game.create(world, discPathId(disc), seed);
      const io = new BotIO(game, mulberry(seed), { verbose: !!opt.verbose, strong: !!opt.strong, noqte: true });
      // --text: print every line, card, effect summary, notice and choice the game shows.
      if (opt.text) {
        const say = (x) => console.log(`  ${x}`);
        io.line = async (l) => say(`${l.speaker ? `${l.speaker.short}: ` : ''}${l.text}`);
        io.card = async (c) => say(`[card] ${c.title} ${c.sub || ''}`);
        io.effects = async (e) => say(`[fx] ${e.map((x) => x.text ?? JSON.stringify(x)).join(' · ')}`);
        const ch = io.choose.bind(io);
        io.choose = async (m) => { say(`[choice] ${m.options.map((o) => o.text).join(' | ')}`); return ch(m); };
        io.o.verbose = true;
      }
      await runGame(game, io);
      const s = game.state;
      const wins = s.career.races.filter((r) => r.place === 1).length;
      const flags = Object.keys(s.flags).filter((k) => /^(couple|objective)\./.test(k));
      console.log(`seed ${seed}: ${s.pendingEnding} · ${s.career.races.length} races, ${wins} wins · nerve ${Math.round(s.m.nerve ?? 0)} · ${game.dateShort()} · hailed ${s.career.hail || "-"}${s.career.hailName ? ` (${s.career.hailName})` : ""} · seen ${Object.keys(s.seen).filter((k) => world.eventIndex[k]?.path).length} disc events${flags.length ? ` · ${flags.join(", ")}` : ""}`);
    } finally { Math.random = saved; }
  }
} else {
  console.log(`Unknown command ${cmd}`);
  process.exitCode = 1;
}
