# Writing content for Wayfaring Stars

Everything the player reads lives in `js/content/`. The engine (`js/engine/`) never needs to change to add scenes, characters, races or a new playable path. After editing, run:

```sh
npm run check     # static checks: speakers, conditions, ids, labels, flags
npm run endings   # every ending resolves and plays
npm run sim       # 20 headless full playthroughs (crashes + balance readout)
```

## Map

| File | What it holds |
|---|---|
| `config.js` | Rules: program requirements, race-entry renown, rewards, stipends, training gains, aging. |
| `stats.js` | The 6 stats, grade bands, aptitudes, running styles, core meters (energy, stress, vices…). |
| `cast.js` | Every speaker and NPC racer. `racer` = races in the world sim. `noSocial` = can't be befriended. `CHATTER` = idle social lines. |
| `houses.js` | Houses and their lore ancestors (inheritance factors). |
| `traits.js` | Traits and their race effects (`noiseSensitivity`, `noiseImmune`, `intimidate`…). |
| `races_real.js` | JRA 2003 graded calendar + international G1s (generated; edit by hand if needed). |
| `races_au.js` | AU-only races. |
| `art.js` | Text art blocks, referenced by key. |
| `events_common.js` | Events any path can get (outings, cravings, training, betting…). |
| `paths/<id>/` | A playable character: `index.js` (definition), `prologue.js`, `story.js`, `endings.js`. |
| `index.js` | Registers paths. Sealed paths appear in the menu as "coming later". |

## Events

```js
{
  id: 'luft.y1.arrival',            // unique, path-prefixed
  title: 'ROOM 214', sub: 'Tracen Academy · Dormitory',
  art: 'gates',                      // optional art key shown on the title card
  card: true,                        // full title card first (default true); false = small header
  // ── when does it fire? (pick one) ──
  at: { programYear: 1, turn: 0 },   // fixed slot, fires at the start of that turn
  trigger: 'turn',                   // 'turn' | 'race_before' | 'race_after' | 'year_end' | 'expelled'
                                     // | 'graduation' | 'tier' | 'summit' | 'retire' | 'inheritance'
  pool: 'social:khan',               // drawn when the player does something; see pools below
  when: { meter: 'alcohol', gte: 20 },   // extra condition
  chance: 0.4, once: true, cooldown: 6, priority: 5, weight: 10,
  beats: [ ... ],
}
```

`once` defaults to `true` for `at`/`trigger` events and `false` for pool events.

**Pools:** `outing:quiet` `outing:town` `outing:night` · `social:<castId>` · `train` `train:<stat>` · `rest` · `work` · `clinic` · `craving:alcohol` `craving:gambling` · `bet:won` `bet:lost` · any pool a path action names (Lüft: `therapy`, `letter`).

Turn order: stipend → inheritance (program start / after hailing) → `at` events → up to 2 `turn` triggers → cravings → hub.

## Beats

A scene is a list of beats played top to bottom, one click each.

```js
beats: [
  'Plain narration.',
  '~ Quiet, dim, italic narration.',
  '!! NOISE — RENDERED AS AN ASSAULT',     // hyperacusis moments
  '--',                                     // a breath (divider)
  'khan: Dialogue from a cast id.',         // 'player:' or 'me:' = the path's own speaker
  { art: 'stairs', caption: 'optional' },
  { card: 'BIG CARD', sub: 'a subtitle' },  // waits for a click
  { do: { stats: { speed: 10 }, m: { stress: -5 } } },   // effects (shown as chips)
  { do: {...}, silent: true },              // effects without chips
  { if: { bond: 'khan', gte: 20 }, then: [...], else: [...] },
  { random: [[...beats], [...beats]] },
  { check: { stat: 'willpower', dc: 400 }, pass: [...], fail: [...] },   // visible % roll
  { label: 'loop' }, { goto: 'loop' }, { end: true },   // labels must be top-level
  { when: {...}, text: 'only if the condition holds' },
  { prompt: 'What do you do?', choice: [
      { text: 'Option', do: {...}, then: [...] },
      { text: 'Gated', req: { stat: 'charisma', gte: 300 } },       // shown locked with the reason
      { text: 'Hidden unless', req: {...}, hide: true },
      { text: 'Only if', if: {...} },                              // not shown at all otherwise
      { text: 'Gamble', check: { stat: 'intelligence', dc: 350 }, pass: [...], fail: [...] },
      { text: 'Said aloud', echo: 'The line your character speaks.' },
  ] },
  (ctx) => [...],                           // escape hatch: compute beats in code
]
```

Placeholders in any text: `{name}` `{first}` `{race}` `{place}` `{year}` `{house}` `{trainer}` `{director}` `{cast:konig}` `{m:honor}` `{flag:x}` `{stat:speed}`.

## Conditions

```js
{ stat: 'willpower', gte: 300 }   { roof: 'speed', gte: 700 }   { meter: 'honor', lt: 40 }
{ flag: 'oath' }   { flag: 'losses', gte: 3 }   { notFlag: 'x' }
{ bond: 'khan', gte: 60 }   { rivalry: 'konig', gte: 75 }   { met: 'konig' }   { romance: 'khan' }
{ trait: 'silence' }   { notTrait: 'silence' }
{ phase: 'program' }   { programYear: 2 }   { careerYear: { gte: 2 } }   { calYear: 2003 }
{ turn: 13 }   { month: 7 }   { half: 'early' }   { age: { gte: 20 } }
{ status: 'solo' }   { hail: 'house' }   { injured: true }   { money: { gte: 5000 } }
{ wins: 'G1', gte: 1 }   { wins: 'graded', gte: 2, scope: 'year' }
{ rank: 'world', lte: 3 }   { peakRank: 'world', lte: 10 }   { tier: { gte: 2 } }
{ lastRace: { won: true } }   { lastRace: { grade: 'G1', placeLte: 3 } }   { lastRace: { beat: 'konig' } }
{ seen: 'event.id' }   { notSeen: 'event.id' }   { chance: 0.3 }
// race_before / race_after only:
{ raceKind: 'debut' }   { raceGrade: ['G1', 'G2'] }   { raceId: 'arima-kinen' }   { marquee: true }   { inField: 'konig' }
{ all: [...] }   { any: [...] }   { not: {...} }   { fn: (ctx) => boolean }
```

Operators: `gte gt lte lt eq ne in`. Unknown keys throw — `npm run check` catches them.

## Effects

```js
{
  stats: { speed: 10 },  roofs: { all: 20 },  m: { stress: -5, honor: 3, money: 20000 },
  mood: 1,  flags: { oath: true },  add: { losses: 1 },
  meet: ['khan'],  bond: { khan: 6 },  rivalry: { konig: 4 },  romance: { khan: true },
  traits: { add: ['silence'], remove: ['hyperacusis'] },
  apt: { long: 'A' },  style: 'closer',  injury: { name: 'Sprain', turns: 3 },  heal: true,
  queue: { id: 'some.event', in: 2 },  log: 'text for the log',  ending: 'luft.end.lost',
  fn: (ctx) => { /* anything */ },
}
```

Stats respect ceilings (roofs). Vice meters (alcohol, gambling) show as levels, never numbers.

## A new path

Copy `paths/eureka_luft/` and edit `index.js`:

- `start` — stats, roofs, aptitudes, style, traits, meters, bonds, flags.
- `meters` — path-only meters shown in CONDITION (`display: 'bar'`, `danger: true` turns red).
- `prologue` — event ids played in order before enrollment (6 pre-enroll turns).
- `events` — everything else; `endings` — evaluated by `priority`, first `when` that matches wins; one without `when` is the fallback.
- `hooks.raceResult(game, rec)` / `hooks.turnEnd(game)` / `hooks.turnStart(game)` — return effects.
- `actions` — extra hub buttons (`req`, `hide`, `text`, `effects`, `pool`).
- `inheritance.sources(game)` — `[{ id: ancestorId, strength }]` (Lüft's comes from an oath, not blood).
- `socialGate` — who can't be socialized with yet, and why.
- `hailOptions` — graduation choices that replace or add to the defaults (house / Tracen).

Then register it in `js/content/index.js` (replace its sealed placeholder).
