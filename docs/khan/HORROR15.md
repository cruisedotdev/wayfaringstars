# The horror's models, up close (fifteenth pass)

## 1. What Soup asked for (December 25)

> "In general, with this dithering quality increase, I want you to go through EVERY model in the game, especially smaller ones, and increase their realism and quality. I highly suggest using agents for this. SOme look very easily AI generated, with visible primitive quality to some like the shoes or pillows. Experiment with texturing via actualy 3d surfacing, like creases on blankets, etc."

No question round. Everything in §2 is Claude's own call.

## 2. How it's done

- **The light knows what things are made of** (High and Medium, `SKIN` in `places.js`, `skin` in `gl.js`, `glint` in `light.js`). Every material says how deep its grain is, how much a lamp shines in it and how rough it is. The grain, the weave and the cracks are lit like they're really there. Low is the way it was, only with the new models and materials.
- **The materials that were weak were made again**: plaster, lino, wood, iron, cloth, leather, felt, fleece, enamel, asphalt. There are new ones: rubber, card, glaze, linen, knit, chrome, brass, rope, varnish.
- **`shape.js`** is what models are made of when a box or a tube wouldn't do: surfaces with creases, things that are stuffed and sewn, edges that catch the light, seams and stitches, and `stamp`, which works a thing out once and then copies it.
- What small detail there is has to be deeper and darker than it'd be in life, or the dots swallow it.

## 3. The first wave (December 25)

- Made again: everything in her room and the kitchen, clothes, shoes, beds and covers, the A/V room, the box room, the canteen, the classrooms and the school's halls, the nurse's office, all of the racecourse's rooms and tunnels, the streets, and the store with everything in it. New files: `wear.js` (shoes, boots, gloves, a satchel, a hat), `beds.js`, `indoors.js`, `fittings.js`, `lessons.js`, `gear.js`, `offices.js` (the racecourse), `curb.js` (the streets) and `wares.js` (the store).
- Shoes that only stand around have less than half of the triangles (`less` in `wear.js`).
- **Loading**: most rooms have about twice as many triangles, and the first time they're built takes about twice as long. Against that, the light on the streets is worked out once for each corner (`paint` in `town.js`, a quarter faster, and the numbers are exactly the same), and a painted material isn't drawn twice (`textures` in `places.js`, a quarter faster the first time).
- What shines does it in painted places as well now (`gl.js`), so pipes and tanks look round.
- Over the 60,000 triangles that a room was supposed to have: her changing room (95,000, and it had 72,000), the concourse (84,000), the kitchen way (74,000), the nap room and the nurse's lamps.
- Checked: 209 rooms of the raceway and the hallway walked through by a test that goes to every corner, with no way out through a wall and no errors. Not checked: a real Ryzen 3, which is what the numbers are for.
- Not good yet: the magazine rack is a bit busy from far away, the shrine's harder to make out from across the street, and the slept-in cover's only a little better than it was.

