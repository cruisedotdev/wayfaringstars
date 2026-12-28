# Agnes Khan's horror, the nineteenth pass: the picture

Only how the 3D looks. Nothing in any of the nights is different. The light itself is still HORROR13.md §3.

## 1. What Soup asked for

Ambient occlusion, HDR with bloom and eyes that adapt, and other effects like that. Reflections in one scene first, and everywhere if they look good there.

## 2. What there is now

| | Low | Medium | High |
|---|---|---|---|
| Small dark spots where something's standing on something else (0.15 m) | | yes | yes |
| Dark corners, bigger and stronger than before (0.75 m) | | | yes |
| Eyes that adapt | | yes | yes |
| A picture that can be brighter than white, and bloom around what is | | | yes |
| Reflections in smooth floors | | | yes |

- **Corners** (`light.js`, AIR).
- **Bloom** (`after.js`): only what gives off light itself, like lamps, lanterns and windows. A wall or a rim that's lit very brightly doesn't glow. The sky stays black.
- **Reflections** (`after.js`): every floor that shines enough gets them by itself, by its `skin`: shine 0.15 or more, and roughness 0.36 or less. Only what's in the picture can be seen in there.
- **Eyes** (`gl.js`, pupil): from 0.8 to 1.3, and always back to 1 when she stays where she is, so every place is as bright as it was tuned to be. They go by the lamps nearby and not by the picture, and a lamp that's gone out counts for a few seconds longer, so nothing that flickers gets through to the whole screen. They're off with reduced motion.
- **Soft shadows under furniture** with legs that are too thin for the corners to find: the desks in the exam hall, and the tables at the fair (`shadow` in `stands.js`).
- When it's too slow it takes fewer dots first, then it's the same as Medium, then the next place is lit the old way. A card that can't do HDR leaves out bloom and reflections.

Turned down: ACES (it's mostly about color, and the dots throw that away), ray tracing (browsers can't get at the hardware), and anything with grain or that uses the frame before (the dots would crawl).

Fixed on the way: `airAt` in `gl.js` compared a distance with twice that distance, so the haze and the dark corners were smeared over the edges of things. The rims of the touch pools were lit from both sides, so the lamp in the pool lit up the outside of them.

## 3. What hasn't been checked

- **Nobody's played it.** Every night was opened in all seven ways (`tools/nights.mjs`), and the first few rooms were compared with how they looked before.
- It was measured on an RTX 3070 and not on Soup's laptop. The laptop's meant to be on Medium (HORROR18.md §2).
- Firefox wasn't there to try it in.
- Of the nights in the snow only her room was looked at, not outside.
