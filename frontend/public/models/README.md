# Adding real 3D models (GLB / glTF)

KAWN ships with procedural Three.js models, so no asset is required to run.
To use a real model for a product:

1. Put the file here, e.g. `public/models/skydrive-x1.glb`
2. In `src/data/products.ts`, set `glbUrl: '/models/skydrive-x1.glb'` on that product.

The viewer will auto-centre and scale the model. While it loads — or if it fails to load —
the built-in procedural model is displayed, so the page never breaks.
Hotspot positions use per-model anchors in `src/components/exhibition/models.tsx` (`ANCHORS`);
adjust them to match your model.
