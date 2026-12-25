# The horror's models, up close (fifteenth pass)

## 1. What Soup asked for (December 25)

> "In general, with this dithering quality increase, I want you to go through EVERY model in the game, especially smaller ones, and increase their realism and quality. I highly suggest using agents for this. SOme look very easily AI generated, with visible primitive quality to some like the shoes or pillows. Experiment with texturing via actualy 3d surfacing, like creases on blankets, etc."

No question round. Everything in §2 is Claude's own call.

## 2. How it's done

- **The light knows what things are made of** (High and Medium, `SKIN` in `places.js`, `skin` in `gl.js`, `glint` in `light.js`). Every material says how deep its grain is, how much a lamp shines in it and how rough it is. The grain, the weave and the cracks are lit like they're really there. Low is the way it was, only with the new models and materials.
- **The materials that were weak were made again**: plaster, lino, wood, iron, cloth, leather, felt, fleece, enamel, asphalt. There are new ones: rubber, card, glaze, linen, knit, chrome, brass, rope, varnish.
- **`shape.js`** is what models are made of when a box or a tube wouldn't do: surfaces with creases, things that are stuffed and sewn, edges that catch the light, seams and stitches, and `stamp`, which works a thing out once and then copies it.
- What small detail there is has to be deeper and darker than it'd be in life, or the dots swallow it.
