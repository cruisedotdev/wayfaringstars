// Static checks for authored content. Run: node tools/check-content.mjs
// Errors (exit 1): unknown condition keys, unknown speakers/cast/traits/events/races, bad goto labels.
// Warnings: flags that are read but never visibly written, unknown beat keys.
// The checks themselves live in js/disc/check.js (the editor runs them on discs too).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildContent } from '../js/content/index.js';
import { checkWorld } from '../js/disc/check.js';

const src = [];
const walk = (dir) => { for (const f of readdirSync(dir)) { const p = join(dir, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.js')) src.push(readFileSync(p, 'utf8')); } };
walk(fileURLToPath(new URL('../js/content', import.meta.url)));
walk(fileURLToPath(new URL('../js/engine', import.meta.url)));

const { errors, warnings, counts } = checkWorld(buildContent(), { source: src.join('\n') });
console.log(`Checked ${counts.events} events, ${counts.cast} cast, ${counts.races} races, ${counts.paths} path(s).`);
for (const w of warnings) console.log(`  warn  ${w.where}: ${w.msg}`);
for (const e of errors) console.log(`  ERROR ${e.where}: ${e.msg}`);
console.log(errors.length ? `\n${errors.length} error(s), ${warnings.length} warning(s).` : `\nOK — ${warnings.length} warning(s).`);
process.exitCode = errors.length ? 1 : 0;
