# KAWN — immersive 3D storefront

React 19 + Vite 8 + **TypeScript**, Tailwind v4, React Router, i18next (EN/AR with
full RTL), Zustand. 3D via react-three-fiber; `<model-viewer>` for product pages.

```bash
npm install
npm run dev        # http://localhost:5174
npm run typecheck  # tsc --noEmit, strict
npm run build      # typecheck + production bundle
```

Port **5174** on purpose — `5173` belongs to the existing editorial frontend in
`../frontend`, which this project does not touch.

---

## Status

Built in the delivery order from the brief. Phase 1 is complete.

| Phase | Scope | State |
|---|---|---|
| **1** | setup, design system, routing, i18n/RTL | **done** |
| **2** | Home 3D scene, scroll camera, placeholder models | **done** |
| **3** | Solar department + product page + solar calculator | **done** |
| 4 | cart, checkout, order tracking, backend wiring, auth | |
| 5 | compare, "help me choose", AR, remaining departments | |
| 6 | admin dashboard, optimisation, deployment | |

Pages for phases 2–6 exist as routed shells that name the phase they arrive in.
They are scaffolding for the delivery order, not permanent placeholders.

---

## What phase 1 delivers

**Design system** — `src/styles/global.css`. Tailwind v4 is configured in CSS,
so every token in `@theme` is both a CSS variable and a utility: `--color-base`
and `bg-base` are one declaration.

Three colours, and no fourth hue anywhere:

| | | |
|---|---|---|
| `#0D1215` | `--color-base` | every surface, in six steps |
| `#FFCB71` | `--color-brand` | the single accent |
| `#F9F9F9` | `--color-ink` | all text, in three opacities |

The brief asked for an accent per department. The palette has room for one, so
all four departments carry the amber and are told apart by their index and
their content. Restoring four accents is a change to `accent` in
`config/departments.ts` and nothing else — every component reads that field.

Dark by default. Glassmorphism is a single `.kawn-glass` class, reserved for
small panels.

**i18n and RTL** — English and Arabic, with direction derived from the language
rather than stored: adding a third language is one entry in `LANGUAGES` and the
document direction, font family and every logical CSS property follow. Layout
uses logical properties (`ms-*`, `inset-inline-*`), so RTL is a `dir` attribute,
not a mirrored stylesheet. Arabic gets IBM Plex Sans Arabic; Latin gets Space
Grotesk and Inter.

One correction worth keeping: the display scale sets `line-height: 0.95`, which
suits Space Grotesk and **clips Arabic ascenders and diacritics**. The RTL
override has to be unlayered CSS — in `@layer base` Tailwind's own `text-hero`
utility sits in a later layer and wins.

**Routing** — all nine routes are live. Paths are built from `config/routes.ts`,
so a route that moves moves in one file. Every route except the homepage is
lazy-loaded.

**State** — `cartStore` (persisted, with the deposit field the brief requires for
robots and EVs) and `sceneStore`. Scroll progress and camera transforms are
deliberately **not** in a store: they are read inside the render loop, and a
per-frame value in a store re-renders the whole tree sixty times a second.

**The homepage** is the non-3D fallback the brief requires — a real page with the
same four departments and routes the 3D tour will use. Phase 2 mounts the house
beside it and `simpleView` chooses between them.

---

## What phase 2 delivers

One continuous scene of a sectioned house - solar on the roof, an EV in the
garage, a robot and a lamp in the living room, smart devices on the shelves -
with the camera travelling a path as you scroll. Five stops, each with its own
headline and its department's accent colour.

Everything is built from boxes and cylinders, per the placeholder strategy: the
camera path, hover, click-through and routing all work before a single GLB
exists.

**Scroll handling.** A tall container holds the distance, a sticky viewport pins
the canvas. Progress lives in a *ref*, read inside `useFrame` - a scroll handler
calling `setState` would re-render the scene on every wheel tick. Only the stop
index is state, so a full scroll causes four React renders rather than four
hundred.

**Camera.** Positions are interpolated between stops with smootherstep, then
damped frame-rate-independently, so the camera settles into each stop instead of
tracking the scrollbar exactly. Clicking an object hands control to a GSAP tween
(`flyTo`) and takes it back when the tween finishes.

**Interaction.** Hovering an object outlines it in the department colour with
drei's `Outlines` - an inverted-hull shell that needs no post-processing pass,
so it still works on mobile where post-processing is off. Hover state is local
to the object, not in the store: a pointer crossing two objects would otherwise
re-render every subscriber.

**Tiers.** `useDeviceCapability` decides between three outcomes, with no
user-agent sniffing: `prefers-reduced-motion` or no WebGL gets the static view;
a coarse pointer, a narrow screen or four cores or fewer gets the scene at lower
DPR with shadows and contact shadows off; everything else gets the full scene.
The department grid renders under the tour either way, so the tour is an
entrance, not a gate.

### The house

`components/three/House.tsx` — still boxes, no model file, but built the way a
building is built. What makes it read as real, in order of how much each
matters:

1. **Window openings.** A `PiercedWall` emits the sill, header and piers
   *around* each hole, with a frame and glass in it. A dark box stuck on a flat
   wall never looks like a window.
2. **Warm light inside.** It is dusk, and light coming out of the openings is
   what separates a house from a model of a house. Five point lights sit just
   inside, short-range, so they light the reveals without washing the facade.
3. **Human proportions.** 2.4 m door, 1.4 m windows on a 0.9 m sill, 3.2 m
   floor to floor. Everything else is measured off those.
4. **More than one material.** Warm plaster, timber cladding, glass, dark
   metal, concrete — lit by one low sun, so they separate by value.

`components/three/Outdoors.tsx` gives it somewhere to stand: a dusk sky drawn
into a 2×256 canvas and used as the scene background, fog **in the same colour
as the sky's lowest stop**, a large ground plane, a paved approach, and
planting for scale. The sun sits low and to the side, because a light from
overhead flattens a building and the long shadows are most of what sells it.

Every department object stands in open air — on the roof, in the open garage
bay, or on the terrace. None of them is behind glass.

### Three fixes this phase needed

| Symptom | Cause |
|---|---|
| The house was barely visible | lit and coloured for a night scene - navy objects on a navy page. Surfaces now carry their own value range and the key light is more than twice as strong |
| No solar panels anywhere | the array was at y 5.3 and the roof slab at 5.75 — it was *under* the roof |
| The roof appeared to float | no upper-storey side walls to carry it |

---

## What phase 3 delivers

**Real models replaced the primitives.** The robot, car and solar panel now
load as GLB. `SceneModel` resolves one config entry to either boxes or a file,
and the primitive stays mounted as the Suspense fallback, so the house is never
a scene with a hole in it.

| Model | Source | Shipped | How |
|---|---|---|---|
| robot | 14.5 MB, 150k tris | **1.21 MB**, 19k tris | textures → 1024px WebP, mesh to 42%, quantized |
| car | FBX + 24.7 MB textures | **0.40 MB**, 10.6k tris | FBX → GLB, ORM packed, 768px WebP |
| solar | FBX + 8.9 MB textures | **0.10 MB**, 1.9k tris | as above |

1.7 MB of models against the brief's 3 MB initial-load budget.

**Solar department** — hero, in-stock filter, three sort orders, product grid.
One component serves all four departments; which one it is comes from the
route.

**Solar calculator** — bill and roof area in, system size out. Every assumption
is stated on screen and lives in `config/solar.ts`. The roof is a hard
constraint: when it cannot hold the system the bill calls for, the answer is
the system the roof can take and it says so. The arithmetic is in `lib/solar.ts`,
away from the form, so it can be read as arithmetic.

**Product page** — `<model-viewer>` with orbit, auto-rotate, AR and hotspots
anchored to the model; variant and add-on selectors that reprice live; spec
tabs; FAQ; related products; sticky buy bar. Deposit products show what is
payable now against the full price.

**Request a quote** validates and then shows exactly what would be submitted.
It does **not** claim to have sent anything — there is no quotes endpoint until
phase 4, and a fake success message would leave someone waiting for a call that
was never coming.

### Four fixes this phase needed

| Symptom | Cause |
|---|---|
| The roof array showed one panel, not three | `useGLTF` caches and returns the *same* Object3D, and in three an object has one parent — mounting it three times moved it rather than copying it. Each instance now gets a `SkeletonUtils.clone` |
| The robot rendered a third of its height | measuring `geometry.boundingBox` by hand: `KHR_mesh_quantization` keeps the real scale on the node, which a SkinnedMesh does not carry, so every quantized model measured exactly 2.0 across |
| The robot was sized by a depth nobody can see | its bind-pose box is 2.0 deep against a 1.95 height. `fitAxis: 'y'` sizes anything that stands by height |
| Add-on and cart tests silently passed on nothing | the test ran in Arabic from a previous run's localStorage, so every English selector matched nothing. The language is pinned per run now |

---

## Configuration you will actually edit

| File | Holds |
|---|---|
| `src/config/models.ts` | **every** 3D asset path. The swap point: `kind: 'primitive'` draws from boxes and cylinders, `kind: 'glb'` loads `src`. Replacing a placeholder with a real GLB is one line here and nothing else. |
| `src/config/journey.ts` | the camera path — each stop's position, target and department |
| `src/config/products.ts` | the catalogue: prices, variants, add-ons, specs, FAQ, hotspots, both languages |
| `src/config/solar.ts` | every figure the calculator uses — tariff, sun hours, panel rating, cost per kW |
| `src/config/departments.ts` | the four departments, their accents, and the backend category each maps to |
| `src/config/routes.ts` | every path |
| `src/i18n/en.json`, `ar.json` | all copy |

---

## Backend

The existing KAWN API in `../backend` is reused, not rebuilt — Express +
PostgreSQL + Prisma + JWT, migrated, seeded, 70 integration tests passing. Vite
proxies `/api` to `http://localhost:5000`, so development needs no CORS
preflight. `config/departments.ts` maps each department to its backend category
slug.

---

## Verified

`npm run typecheck` is clean under `strict` with `noUnusedLocals` and
`noUnusedParameters`. Checked in headless Chrome over the DevTools Protocol at
1440px and 390px, in both languages:

| | `lang` / `dir` | Body font | Background | Overflow | Console errors |
|---|---|---|---|---|---|
| English | `en` / `ltr` | Inter | `#0a1020` | none | none |
| Arabic | `ar` / `rtl` | IBM Plex Sans Arabic | `#0a1020` | none | none |
| Arabic 390px | `ar` / `rtl` | IBM Plex Sans Arabic | `#0a1020` | none | none |

All nine routes return 200, and the `/api` proxy reaches the backend.

Phase 2, checked the same way — every camera stop reached and its headline
confirmed, with no console errors at any of them:

| | Canvas | Scroll height | Overflow | Errors |
|---|---|---|---|---|
| Desktop 1600px | 1 (full quality) | 6191px | none | none |
| Mobile 390px | 1 (low power) | 7017px | none | none |
| `prefers-reduced-motion` | **0 — static view** | 1520px | none | none |

Bundle: 109 kB gzip for the app, plus 99 kB (three core) and 179 kB (the tour)
loaded only when the scene runs. `model-viewer` is a further 143 kB gzip that
only a product page pulls in. With 1.7 MB of models, the tour lands around
2.1 MB against the brief's 3 MB budget.

After the palette change and the house rebuild, on port 5174:

| | Canvas | Scroll height | Overflow | Errors |
|---|---|---|---|---|
| Desktop 1600px | 1 | 6191px | none | none |
| Tablet 860px | 1 | 7841px | none | none |
| Mobile 390px | 1 | 7017px | none | none |
| `prefers-reduced-motion` | 0 — static view | 1520px | none | none |

Phase 3 interactions, driven in the browser rather than assumed:

| Step | Result |
|---|---|
| Base price | EGP 168,000 |
| + storage battery | EGP 264,000 |
| + bifacial variant | EGP 288,000 |
| Add to cart | badge 1; persisted as `variant=bifacial, addOns=1, unit=192000` |
| EON-X (deposit product) | "Payable now EGP 150,000 of EGP 2,850,000" |

The calculator was checked by hand against its own stated assumptions: a 2,500
EGP bill at 1.95/kWh is 1,282 kWh; 60 m² of roof holds 16 panels, which is
fewer than the 18 the bill calls for, so the result is roof-limited at 9.28 kW,
EGP 259,840 installed, 93% coverage — which is what it reports.
