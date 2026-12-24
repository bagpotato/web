# The two arms of the opening scene

`src/assets/reach/paw.webp` and `hand.webp` are made here with Blender 5.3. The site does not need any of this to build.

- The hand is a human from the MPFB add-on (CC0), posed bone by bone in `hand.py`.
- The paw is modelled in `paw.py`, with its own fur and stripes.

```
blender -b --python base.py
blender -b --python handrender.py -- hand 420x252 4.4 .15,-.3 22 9
blender -b --python pawrender.py -- paw 420x252 6 -1.1,-.3 -26 9
python pack.py ../../src/assets/reach
```

Every picture stores the shape, not the light: normal x, normal y and lightness, nine frames each. `src/scenes/reach.glsl.js` lights them.
