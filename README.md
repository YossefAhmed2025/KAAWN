# KAWN

A futuristic digital exhibition and storefront. Two folders, one job each.

```
Web_Project/
├── frontend/     React 19 + Vite + TypeScript + Tailwind — the site
├── backend/      Node + Express + PostgreSQL + Prisma — the API
└── _archive/     earlier builds, kept for reference
```

## Running it

```bash
# API — needs PostgreSQL on :5432 and backend/.env filled in
cd backend && npm install && npm run dev        # :5000

# Site
cd frontend && npm install && npm run dev       # :5173
```

The two are independent today: the site reads its catalogue from
`frontend/src/data/`, not from the API. Wiring them together is the next step,
and `backend/README.md` documents every endpoint it exposes.

---

## frontend/

The storefront: home, categories, product listing and detail, a 3D exhibition,
cart, checkout, order tracking and a dashboard. Dark and light themes.

```
frontend/src/
├── components/
│   ├── art/          hero artwork — the 3D house and the SVG fallback
│   ├── cart/ categories/ common/ dashboard/
│   ├── exhibition/   the interactive 3D product viewer
│   ├── home/ layout/ products/
├── data/             products and categories
├── hooks/  pages/  store/  utils/
├── types.ts
└── index.css         design tokens, both themes
```

### The 3D hero

`components/art/house/` holds the KAWN house that sits behind the headline:

| File | Holds |
|---|---|
| `houseConfig.ts` | **every** model path, position and camera value |
| `House.tsx` | the building — pierced walls, windows, cladding, interior lights |
| `Outdoors.tsx` | sky, fog, ground, paving and planting |
| `GlbModel.tsx` | loads and sizes a GLB |

Moving the car, swapping a model or re-aiming the camera is an edit to
`houseConfig.ts` and nothing else.

It is **lazy-loaded**. three.js is around 260 kB gzipped and has no business in
the first paint, so the landing chunk stays at ~112 kB and the procedural SVG
scene that used to be the hero now serves as the fallback underneath — there is
never an empty frame while the house arrives. Anyone who has asked their system
for reduced motion keeps the still artwork, because a camera that never stops
moving is exactly what that preference rules out.

The house follows the theme: dusk with the windows lit in dark mode, late
morning with the glass reflecting the sky in light mode.

Models live in `public/models/` — 1.7 MB for all three, down from 48 MB of
source assets.

---

## backend/

Express + PostgreSQL + Prisma + JWT. Migrated, seeded, and covered by 70
integration tests that run against a real database. See `backend/README.md` for
the schema, every endpoint, the environment variables and the setup commands.

---

## _archive/

Earlier work, moved aside rather than deleted:

| | |
|---|---|
| `frontend-editorial/` | the first build — a light, editorial single page |
| `frontend-3d/` | the standalone 3D build the hero house came from |
| `model-sources/` | the original robot, car and solar files, before compression |
| `kawn-duplicate-copy/` | a duplicate copy that shipped inside the new project |

Nothing here is referenced by `frontend/` or `backend/`. Delete the folder when
you are sure you want none of it.
