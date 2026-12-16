# The sash path select (shelved)

A path-select screen where each character is a winner's sash (JRA 優勝レイ style) hanging from a
brass rail. Hovering one swings it forward and dims the rest. Clicking it lifts it off the rail,
spreads it over the screen and rolls it up from the bottom to show the career outline; ✕ or Esc
rolls it back down. Shelved on 2026-12-14 for the old card grid (`pathSelect` in
`js/ui/screens.js`), because it still felt a little off. Nothing here is loaded by the game.

On 2026-12-15 the card grid was replaced in turn by the record wall (`js/ui/recordwall.js`, designs
in `js/content/records.js`). The card grid is still in git: `pathSelect` and `pathDetail` in
`js/ui/screens.js` at commit 6cf7123.

## What's here

- `current/` is the last version. The crests are layered, satin-stitched cloth shapes, and the names
  are set in Alfa Slab One. The rolled-up sash has no end caps, and there's no motif under the name.
  - `js/ui/sash.js` lays out and paints a sash on a canvas, plus the fringe, the hanging cord, the
    rail and the roll.
  - `js/ui/pathselect.js` is the rack, the hover swing, and the open, roll and close animation.
  - `js/content/sashes.js` holds the five designs: colors, race lettering, crest, name, velvet
    texture, border and small details.
  - `css/sash.css` holds the styles, including the font's `@font-face`.
  - `assets/fonts/` has Alfa Slab One and its license (SIL OFL).
- `earlier/canvas-text-art/` is the canvas renderer from before that: the crests and names are text
  art. No font is needed.
- `earlier/dom-text-art/` is the very first version: plain text in the page, no canvas. It's simpler
  and flatter.

Each earlier folder has its own `sash.js`, `pathselect.js`, `sashes.js` and `sash.css`. Use a
folder's files together; they don't mix with another version's.

The sounds the rack plays (velvet rustle, lift, whoosh, unfurl, roll, unroll, the roll landing)
are still in `js/ui/sfx.js`, which the rest of the game uses. They just aren't called by anything
right now.

## Putting it back

1. Copy the version's files back:
   - `sash.js` and `pathselect.js` go to `js/ui/`
   - `sashes.js` goes to `js/content/`
   - for `current/`, the two font files go to `assets/fonts/`
2. Append its `sash.css` to `css/style.css`. For `current/`, put the `@font-face` block near the
   top, beside VT323's.
3. In `js/ui/screens.js`, add `import { pathSelect as sashRack } from './pathselect.js';` at the
   top. Then replace `pathSelect` (it calls the record wall now) with:

   ```js
   // ── path select: the sash rack (pathselect.js) ──
   export function pathSelect(app) {
     sashRack(app, { back: () => titleScreen(app), pickSlot });
   }
   ```

4. In `js/content/index.js`, add `import { SASHES } from './sashes.js';` and put `sashes: SASHES,`
   in the object `buildContent()` returns (after `art: ART,`).
5. For `current/`, put the font credit back in the README:
   `- Font: [Alfa Slab One](https://fonts.google.com/specimen/Alfa+Slab+One) by José María Solé, SIL Open Font License (assets/fonts/OFL-AlfaSlabOne.txt), for the names on the path-select sashes.`

The designs were written for the game as it stood on 2026-12-14. A path added since then gets a
plain sash until it has an entry in `sashes.js`.
