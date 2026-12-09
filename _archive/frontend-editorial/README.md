# KAWN — Frontend

The KAWN homepage. React 19 + Vite 8, JavaScript (no TypeScript), CSS Modules,
Framer Motion for animation, Lucide for icons, React Router for navigation.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle into dist/
npm run preview  # serve the built bundle
npm run verify   # render every component in Node and assert on the output
```

---

## 1. Structure

```text
frontend/
├── index.html                    fonts, meta, favicon
├── vite.config.js                @ alias, port 5173, /api proxy to the backend
├── public/favicon.svg
├── scripts/
│   └── render-check.jsx          the `npm run verify` harness
└── src/
    ├── main.jsx
    ├── App.jsx                   router + global MotionConfig
    │
    ├── components/
    │   ├── navbar/   Navbar
    │   ├── hero/     Hero · HeroProduct · HeroBackground
    │   ├── categories/ CategoriesSection · CategoryCard
    │   ├── products/ FeaturedProducts · ProductCard · ProductShowcase
    │   ├── ecosystem/ EcosystemSection
    │   ├── future/   FutureSection
    │   ├── cta/      CTASection
    │   ├── footer/   Footer
    │   └── ui/       Button · Reveal · SectionHeading · ProductVisual
    │
    ├── visuals/                  the drawn product artwork (SVG components)
    ├── data/                     products · categories · ecosystem · navigation
    ├── hooks/                    usePointerParallax · useMediaQuery · useScrollState
    ├── pages/                    Home · NotFound
    └── styles/                   variables.css · global.css
```

Every section is a self-contained component with its own CSS Module. Each owns
its background, spacing and motion, so none depends on its neighbours. Editing
the hero means opening `components/hero/`; nothing else.

`pages/Home.jsx` contains no markup, styling or content — only the order of the
sections.

---

## 2. Where to change things

| You want to… | Open only this |
|---|---|
| Add, remove or edit a product | `src/data/products.js` |
| Change which products are featured | flip `isFeatured` in `products.js` |
| Change which product gets the big showcase | `showcaseProduct` in `products.js` |
| Change the floating labels on the showcase | `showcaseLabels` on that product |
| Add or edit a category | `src/data/categories.js` |
| Retune the ecosystem diagram | `src/data/ecosystem.js` (percentage coordinates) |
| Change nav or footer links | `src/data/navigation.js` |
| Add or move a hero object | `HERO_OBJECTS` in `components/hero/Hero.jsx` |
| Restyle the whole site | `src/styles/variables.css` |
| Change the reveal animation globally | `components/ui/Reveal.jsx` |

No component file contains a product name, price or spec. The `npm run verify`
suite asserts this stays true by checking that content rendered on the page
traces back to the data files.

---

## 3. Design system

All tokens are in `src/styles/variables.css`. Nothing is hardcoded in a
component.

**Colour** — a neutral spine (`--c-paper` → `--c-ink`) carries the whole page.
Orange (`--c-accent: #ed5a1f`) is rationed: primary buttons, the single accent
element inside each product drawing, the active underline, the tick beside a
section label, and the hover rule on a card. Nothing glows.

**Type** — Space Grotesk for display, Inter for body, both on a fluid
`clamp()` scale. Editorial headings take their line breaks from data or an
array, never from whatever width the container happens to be.

**Fonts** are loaded from Google Fonts in `index.html`. To self-host — worth
doing for production, and necessary if you cannot send visitor IPs to a third
party — drop the woff2 files in `public/fonts`, replace the `<link>` with an
`@font-face` block, and change nothing else: the families are named only in
`variables.css`.

---

## 4. Product artwork

There is no real render, photograph or GLB file for these products, so each one
is **drawn as vector artwork** in `src/visuals/` rather than represented by a
grey placeholder box or a fabricated image URL. The drawings ship in the bundle,
stay sharp at any size, and adapt to dark sections through the CSS variables in
`visuals/visual.module.css`.

`ui/ProductVisual.jsx` is the single seam between "what a product looks like"
and every component that displays one. It resolves in this order:

1. `item.image` — a real render. Lazy loaded, `fetchPriority="high"` above the fold.
2. `item.visual` — the drawn artwork from the registry.
3. nothing — renders `null`, never a broken-image icon.

**To swap in real photography:** put the files in `public/products/`, set
`image: '/products/k01.png'` on the record in `products.js`, and every card,
hero object, search result and showcase picks it up. No component changes.

`model3D` is present on every product and left `null` on purpose — the field is
reserved for a future GLB/GLTF asset, and a made-up URL would only break later.

---

## 4b. 3D models in the hero

Three GLB models render in the hero on desktop and tablet. They are declared in
`data/products.js`, not in any component:

```js
model3D: '/models/robot.glb',
model3DView: { yaw: -1.2, pitch: 0, zoom: 1.95, offsetY: 0, spin: 0.9 },
```

`yaw/pitch/roll` are radians, `zoom` is the fraction of the frame to fill,
`spin` is how far the model turns across the hero's scroll. Adding a fourth
model is those two lines on a product and nothing else.

### Preparing a model

The supplied sources were 48 MB of textures and a 15 MB GLB - not shippable in
a hero. The pipeline that produced `public/models/`:

| Model | Source | Shipped | What was done |
|---|---|---|---|
| robot | 14.5 MB GLB, 150k tris | **1.88 MB**, 45k tris | textures → 1024px WebP; mesh simplified to 30% (meshoptimizer); `KHR_mesh_quantization` |
| car | FBX + 24.7 MB textures | **0.96 MB**, 11.8k tris | FBX → GLB; metalness/roughness/AO packed into one ORM map; all maps → 1024px WebP |
| solar | FBX + 8.9 MB textures | **0.19 MB**, 1.9k tris | as above |

Tools: `fbx2gltf`, `@gltf-transform/*`, `sharp`, `meshoptimizer`. They are **not**
project dependencies - conversion is a one-off and the committed GLBs are the
deliverable. Quantization was chosen over Draco or meshopt compression because
three.js reads `KHR_mesh_quantization` natively, with no decoder script to load
at runtime.

### How it renders

`components/three/ProductModel.jsx` is loaded with `React.lazy`, so three.js and
drei - about 995 kB raw, 265 kB gzipped - are a **separate chunk** that only
downloads when an object with a model mounts. The main bundle is unchanged at
482 kB. The drawn SVG renders immediately and stays underneath as the loading
state, fading out only once the GLB reports ready, so there is never an empty box.

One canvas per object rather than one shared canvas: each hero object is a
different model, so nothing is duplicated across contexts, and every object keeps
the DOM-level parallax, scroll drift and float animation it already had.

Three things that are easy to get wrong here, and how they are handled:

- **Measuring the model.** `Box3.setFromObject` uses world matrices, so once the
  model is mounted under a group that rotates and scales it, it measures the
  *transformed* model - and feeding that back into the scale is a loop. The same
  car measured 4.911 units long, then 2.741, then 2.901, growing each time the
  canvas resized. `measureLocal()` walks the geometry and expresses every mesh
  box relative to the root, giving the same answer however the model is mounted.
- **Recentring.** The offset goes on a wrapper group, never on `scene.position`.
  Writing to the loaded scene's own transform overwrites what the exporter put
  there, and the measured centre already accounts for it.
- **Fitting.** Normalising by the longest axis alone makes the 4.91-unit car fill
  a sixth of the frame. The fit uses the canvas's own aspect ratio and whichever
  axis runs out of room first.

Lighting is `RoomEnvironment`, generated on the GPU at runtime - no HDR download,
unlike drei's `<Environment preset>`.

Mobile renders no models at all (`enable3D={false}` in `Hero.jsx`): one object is
the whole hero there, and a multi-megabyte GLB plus the three.js chunk is a poor
trade for decoration on a phone connection. Render loops are parked with
`frameloop="demand"` once an object scrolls out of view, so they are not spinning
through the remaining 7000px of page.

---

## 5. Animation and performance

**Pointer parallax never touches React state.** `usePointerParallax` keeps the
cursor in two Framer `MotionValue`s. Motion values live outside the render
cycle, so the subscribed elements write straight to their own transforms —
moving the mouse across the hero causes **zero** React renders. Events are also
coalesced to one read per animation frame, so a high-polling mouse cannot
outpace the compositor.

**One transform per element.** In `HeroProduct` the parallax, the scroll drift
and the idle float are three nested elements, because one element cannot hold
three independent transforms. Each also gets its own compositor layer.

**Only `transform` and `opacity` are animated** in the continuous animations.
Height is animated in exactly one place — the product card's spec reveal — where
it is user-triggered and cheap.

**Scroll reveals run once.** `Reveal` uses `viewport={{ once: true }}`, so
nothing re-triggers on the way back up and no element keeps a transform it no
longer needs.

**Reduced motion is honoured twice.** `MotionConfig reducedMotion="user"` in
`App.jsx` makes Framer skip transform animations globally, and the CSS block in
`global.css` covers the CSS transitions and smooth scrolling. Where an animation
would otherwise be the only way to see something, the component renders the end
state directly rather than a faster animation.

**Mobile is a different layout, not a smaller one.** The hero renders *one*
product from a shorter list — the DOM and animation work shrink with the screen,
not just the pixels. The showcase's floating label field becomes a two-column
list, because absolute positioning around a 260px product in a single column
cannot work.

### Bundle

```
dist/assets/index.css    35.4 kB │ gzip   7.6 kB
dist/assets/index.js    481.0 kB │ gzip 153.7 kB
```

Framer Motion is most of the JavaScript. If you need it smaller, the documented
path is Framer's `LazyMotion` with the `domAnimation` feature bundle and `m`
components in place of `motion` — worth roughly 25 kB gzip. It was not done here
because this page uses variants, layout and scroll features across most
components, and the refactor is wide enough to deserve its own change.

---

## 6. Responsiveness

| | Hero objects | Layout |
|---|---|---|
| **Desktop** ≥1024px | 4 floating | Three-column stage, full parallax |
| **Tablet** 640–1023px | 2 floating | Narrower centre column, objects bleed off the edges |
| **Mobile** <640px | 1, in the flow | Left-aligned type, stacked sections, no parallax |

The hero is a three-column grid: `[left rail] [centre column] [right rail]`.
Objects live in a rail and are anchored to the rail's **inner** edge, so an
object wider than its rail overflows *outward* and is clipped by the section.
This is why a floating product can never slide across the headline at any
viewport width — percentage positions measured against the viewport break as
soon as the side space is thinner than the artwork.

Parallax is disabled on coarse pointers, where there is no cursor to track.

---

## 7. Routing, and what is prepared

`App.jsx` mounts `/` and a catch-all. The homepage already links to the real
future paths through `routes` in `data/navigation.js`:

```js
routes.product('k-01')        // /product/k-01
routes.category('robotics')   // /category/robotics
routes.cart, routes.orders, routes.dashboard
```

Those links are live now and go to `pages/NotFound.jsx`, which resolves the id
against the data files and confirms what the visitor asked for instead of
claiming it does not exist. **The detail pages themselves are not built** —
building them was not part of this work.

To implement one, add a line in `App.jsx`:

```jsx
<Route path="/product/:id" element={<ProductDetail />} />
```

Nothing else changes: every link across the site already points at that path.

---

## 8. Connecting the backend

The KAWN backend lives in `../backend` and listens on port 5000. `vite.config.js`
proxies `/api` to it, so in development you can call relative paths with no CORS
preflight:

```js
const res = await fetch('/api/products?limit=8', { credentials: 'include' });
const { data, pagination } = await res.json();
```

The backend's `CORS_ORIGINS` already allows `http://localhost:5173`, which is why
`strictPort: true` is set — Vite silently moving to 5174 would break credentialed
requests.

`data/products.js` is shaped close to the backend's product model (`id`, `name`,
`category`, `price`, `specs`, `image`), so the swap from static data to the API is
a change to the data module's exports rather than a change to any component.
`formatPrice` already handles the backend's decimal money values.

---

## 9. Verification

`npm run verify` compiles `scripts/render-check.jsx` for Node and renders the
whole tree through `react-dom/server`, so every component actually executes —
this catches bad imports, undefined data access and broken props, which a
bundler build alone does not.

Last run: **23/23 assertions passed**, covering all four hero copy blocks, all
four category titles, all four featured products, the non-featured product's
absence from the grid, the showcase headline and its four technical labels, the
four ecosystem nodes, the closing sections, price formatting, the presence of
the SVG artwork, that product and category links resolve to `/product/:id` and
`/category/:slug`, that no `undefined` or `NaN` reaches the markup, and all
three states of the catch-all route.

What `verify` does **not** cover: visual appearance and animation behaviour.

Those were checked separately by driving the running dev server with headless
Chrome over the DevTools Protocol — scrolling to each section and screenshotting
at 1440px, 860px and 390px. That pass found and fixed four defects that neither
the build nor `verify` could see:

| Defect | Cause |
|---|---|
| Two of the four showcase labels never appeared | four independent `whileInView` observers; two were left parked at their initial opacity. Replaced with one parent-orchestrated reveal |
| Product artwork clipped at the base in cards | a width-only art box let a tall drawing (the robot is 300x420) resolve its own height and overflow. Box is now pinned with insets |
| A stray orange arc beside the solar panel | a decorative "sun" detached from the product silhouette at card size. Removed |
| Horizontal scrollbar on mobile | the outermost ecosystem node plate reached 8px past a 390px viewport. Node coordinates now resolve against an inset `.field` |

Current state at all three widths: **no horizontal overflow, no console errors**,
7 sections, 13 product/category links, all artwork within its box.

With the 3D models in place, measured the same way:

| | WebGL canvases | Models loaded | Overflow | Console errors |
|---|---|---|---|---|
| Desktop 1440px | 3 | 3 | none | none |
| Tablet 860px | 2 | 2 | none | none |
| Mobile 390px | 0 (SVG) | – | none | none |
