# Advanced components

Code that runs with a disc's game, for things the forms and rules can't do. Stuck? Ask Soup!

A component is `{ id, name, trigger, code, off }` in the disc's `advanced` list (the editor's
Advanced section). `trigger` is:

- `init`: every time a game on the disc starts or loads. Set up windows and buttons here.
- a rule moment (`turnStart`, `turnEnd`, `monthEnd`, `yearEnd`, `raceBefore`, `raceResult`,
  `trainFail`, `hail`, `graduation`, `expelled`, `retire`, `rankMark`, `summit`), or an action
  moment after she acts (`action:train`, `action:rest`, `action:social`, `action:outing`,
  `action:work`, `action:clinic`, `action:race`).
- `manual`: never runs on its own. (A button's `onClick` is its own code.)

`code` is the body of an async function. It gets one argument, `wfs`:

| | |
|---|---|
| `wfs.state`, `wfs.game` | the live game, full access |
| `wfs.vars` | what the moment passes in (`raceResult`: `raceId, grade, place, won, field, dnf`; see `js/engine/rules.js`) |
| `wfs.apply(effects)` | apply effects (the same effects as events and rules), shown to the player; returns the lines |
| `wfs.cond(condition)` | check a condition → `true`/`false` |
| `wfs.queue(eventId, inTurns)` | queue an event |
| `await wfs.play(beats)` | play beats now (or `wfs.play('event.id')`) |
| `wfs.rng()` | 0..1 from the game's seeded RNG (same seed, same result) |
| `wfs.data` | this disc's own bag, saved inside the save (`state.discData`) |
| `wfs.ui.hubButton({ id, label, desc, onClick })` | a button in the hub's DISC window; `onClick(wfs)` |
| `wfs.ui.statusWindow({ id, title, render })` | a window in the hub's first column; `render()` returns text (or a DOM element) |
| `wfs.ui.statPanel({ id, title, render })` | the same, under STATS |
| `await wfs.ui.modal({ title, text, buttons })` | a box; resolves with the index of the button pressed |

Calling `hubButton`/`statusWindow`/`statPanel` again with the same `id` replaces it.

Errors get caught. The player sees `Component "<name>" failed and is off for this save: …`, the
component stays off for that save (`state.componentsOff`), and the game carries on. Crash reports
list the components that failed. The headless bot (`node tools/disc.mjs play`, and the editor's
SIMULATE) runs components too, and there `wfs.ui.modal` always answers 0.

## Example: a team system

Three components: a TEAM window and a hub button, points from race results, and a monthly bonus.
Team members are ordinary major characters made in Characters.

**Team: setup** (`init`)

```js
wfs.data.team ||= { name: 'Team Vale', points: 0, members: ['ines', 'hale'] };
const t = wfs.data.team;
wfs.ui.statusWindow({
  id: 'team', title: 'TEAM',
  render: () => `${t.name}\nPoints: ${t.points}\n${t.members.map((id) => wfs.game.content.cast[id]?.name || id).join(', ')}`,
});
wfs.ui.hubButton({
  id: 'team.talk', label: 'Team talk', desc: 'Team points +1. Free.',
  onClick: (w) => { w.data.team.points += 1; },
});
```

**Team: race points** (`raceResult`)

```js
if (wfs.vars.place <= 3) wfs.data.team.points += 4 - wfs.vars.place;
```

**Team: monthly bonus** (`monthEnd`)

```js
const t = wfs.data.team;
if (t.points >= 20) {
  t.points -= 20;
  wfs.apply({ m: { money: 50000 }, bond: Object.fromEntries(t.members.map((id) => [id, 2])) });
  await wfs.ui.modal({ title: 'TEAM', text: `${t.name} cashes in 20 points.\nThe sponsor pays ¥50,000.`, buttons: ['Nice'] });
}
```

`tools/discs/test-disc.json` carries the first two (plus one that fails on purpose, to show the
error handling).
