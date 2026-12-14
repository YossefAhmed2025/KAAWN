# 3D_Products

Raw source assets that are **not** web-ready.

The models the site actually serves do not live here — they live in
`frontend/public/models/<category>/`, because Vite serves `frontend/public`
as the site root and the catalogue references them by URL
(`/models/robots/teal_v.2.glb`). Moving them out of `public/` would stop them
loading. Keeping a second master copy here would mean 195 MB duplicated and
two libraries free to drift apart, so there is one library, organised by
category, in the place it has to be served from.

What belongs here instead: source files in formats the browser cannot load,
kept until someone converts them.

## Current contents

| File | Why it is here |
|------|----------------|
| `_source/Format3.fbx` | FBX. Three.js loads glTF/GLB; it cannot load this. Needs converting to `.glb` before it can be used. |

## Converting an FBX to GLB

Blender will do it: `File > Import > FBX`, then `File > Export > glTF 2.0`,
format **glTF Binary (.glb)**. Export the result straight into the matching
category folder under `frontend/public/models/`, then add a product entry in
`frontend/src/data/products.ts` pointing at it, and re-run
`node prisma/seed-storefront.js` from `backend/` so the API catalogue matches.

## The served library

```
frontend/public/models/
├── future-transportation/   7 models
├── renewable-energy/        4 models
├── robots/                  7 models
├── smart-homes/             7 models
├── car.glb                  used by the homepage hero stage
└── robot.glb                used by the homepage hero stage
```
