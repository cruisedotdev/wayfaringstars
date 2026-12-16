# Script grammar (the editor's Script tab)

Status: **draft for Soup's review.** It's built and round-trips every canon scene, but nothing is
locked in until you've read it. No disc depends on it yet, so changing it is cheap now.

The Script tab shows a scene as text. It's the same data as the blocks: edit either one and the
other follows. Code: `js/editor/script.js`. Test: `node tools/script-roundtrip.mjs` (every canon
scene without code in it goes beats → text → beats and must come back the same: 622 do).

## Lines

One beat per line. Lines read the way scenes are already written:

```
Plain narration.
~ Quiet narration (dim).
!! A noise quicktime event's caption.
--
khan: A line from a character, by id.
me: A line from the protagonist.
```

Commands are in square brackets:

```
[art stairs]                 [art stairs | a caption]
[card ENDING · STEADY]       [card BIG TITLE | a subtitle]
[do { bond: { khan: 5 }, m: { stress: -4 } }]      effects, shown as chips
[do! { flags: { met: true } }]                     effects, no chips
[label loop]   [goto loop]   [end]
```

A line of text that would read as a command starts with a backslash: `\[sic]`, `\if only:`.
Blank lines don't matter.

## Blocks

Indent by two spaces. Branches are blocks under a line ending in `:`.

```
if { bond: 'khan', gte: 20 }:
  khan: You again.
else:
  She doesn't look up.

if bond.khan >= 20 && flag.oath:
  A condition can be an expression instead (docs/editor/DISC_FORMAT.md).

random:
  option:
    It rains.
  option:
    It doesn't.

check { stat: 'willpower', dc: 400 }:
  pass:
    You hold it.
  fail:
    You don't.

choice: What do you do?
  * Stay.
    @do { bond: { khan: 3 } }
    khan: Good.
  * Leave.
    @req { meter: 'nerve', gte: 30 }
    @lockText You can't make yourself go.
  * Try to talk her round.
    @check { stat: 'charisma', dc: 350 }
    pass:
      She listens.
    fail:
      She doesn't.
```

Options start with `* `. Their settings come first, one per line: `@req`, `@if`, `@do`, `@check`,
`@hint`, `@lockText`, `@echo`, `@say`, `@kind`, `@hide`, `@goto`, `@end`. A setting with no value
means yes (`@kind`). Text settings take plain text; the others take a value written like the game's
source (`{ stat: 'charisma', gte: 300 }`).

## Anything else

A beat the forms above don't cover (say, a line with its own condition) is written as a value:

```
@{ when: { flag: 'x' }, text: 'Only if x.', style: 'sys' }
```

Values use the game's source style: `{ key: value }`, `[a, b]`, `'text'`, numbers, `true`,
`false`, `null`. Keys need no quotes unless they have odd characters.

## Errors

The Script tab lists errors with line numbers (bad indent, tabs, an `else:` with no `if`, a
`check` with no `pass:`, a value that doesn't parse). The blocks keep the last good version until
the text parses.
