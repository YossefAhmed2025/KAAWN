# KAWN — Storefront

The public site: a scrolling exhibition of four technology chapters, a browsable
catalogue, a real-time 3D viewer for every product, and a cart that checks out
against the KAWN API.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build
npm run lint      # oxlint
npm run preview   # serve the production build
```

Needs the API running on `http://localhost:5000` (see [`../backend/README.md`](../backend/README.md)).
Set `VITE_API_URL` in a `.env` only if it lives somewhere else.

## Stack

React 19 · Vite · JavaScript (ESM, `.jsx`) · React Router · Tailwind CSS v4 ·
Three.js · React Three Fiber · Drei · Zustand (persisted to `localStorage`) ·
Lucide icons · self-hosted Inter / Space Grotesk / Orbitron via `@fontsource-variable`.

## Routes

| Route | Page |
|---|---|
| `/` | Home — hero, about, four chapters, contact |
| `/categories` | Collections |
| `/category/:slug`, `/products` | Listing — search, category chips, sort |
| `/product/:slug` | Details — 3D preview, gallery, specs, quantity, cart, favourites |
| `/exhibition`, `/exhibition/:slug` | The 3D viewer — orbit, zoom, reset, fullscreen, info points |
| `/cart` → `/checkout` → `/order-success/:orderId` | Checkout, against the real API |
| `/login`, `/signup` | Account |
| `/dashboard/*` | Overview, My Orders, Favorites, Settings |

`/checkout` and `/dashboard` are guarded: a signed-out visitor is redirected to
`/login` and sent back afterwards.

## Structure

```
src/
  components/
    kawn/         the home page: hero, about, the four chapters, footer
    exhibition/   the 3D viewer, model loading and framing
    products/     cards, gallery, purchase panel, model previews
    art/          the product stage used by cards
    cart/ categories/ common/ dashboard/ layout/ auth/
    reactbits/    vendored animation components (PillNav, StarBorder, ...)
    ui/           CardSwap
  data/           products.js, categories.js — the catalogue (see below)
  lib/            api.js, orders.js — the API client
  store/          Zustand: cart, favorites, profile, theme, auth
  pages/ hooks/ utils/
public/models/    the GLB files the viewers load
```

## The catalogue lives here

`src/data/products.js` and `categories.js` are the source of truth for what the
shop sells, because each product carries the GLB its 3D viewer loads. The
backend mirrors these files into PostgreSQL with
`npm run db:seed:storefront`, reusing each product's `id` verbatim — so the id
in the browser is the same string the API and the database use.

Add a product by adding it there, dropping its `.glb` into `public/models/`,
then re-running that seed.

## 3D architecture

* Products render from **GLB files** in `public/models/`, set per product via
  `glbUrl`. A model is centred and scaled on load, so assets do not have to be
  authored to a common size.
* **Rigged models are cloned with `SkeletonUtils.clone`**, not
  `Object3D.clone()`. A plain clone keeps the copy bound to the *original*
  skeleton, which makes a skinned mesh ignore the centring and scaling applied
  to the clone — a robot drawn at a third of its measured size, standing below
  the frame. See `exhibition/ModelLoader.jsx`.
* Framing is solved in `exhibition/fit.js` by projecting the model's bounding
  box corners into screen space and iterating, rather than fitting a bounding
  sphere. A sphere around a tall thin robot is mostly empty air, which is why
  the old fit left so much margin.
* Info points are DOM buttons positioned each frame by projecting per-model
  anchors (`modelConfig.js`). drei's `<Html>` was deliberately avoided: it
  re-parents DOM outside React and crashes on unmount under StrictMode.
* If WebGL is unavailable, or the renderer errors, a static preview with a
  notice is shown instead.

three.js is lazy-loaded — it is around 260 kB gzipped and has no business in the
initial bundle.

## State and persistence

| Key | Holds |
|---|---|
| `kawn-cart` | cart lines; pushed to the API at checkout |
| `kawn-favorites` | favourited product ids |
| `kawn-profile` | the delivery details the checkout form pre-fills |
| `kawn-theme` | dark / light choice |

The session itself is **not** here: it is an httpOnly cookie the API sets, which
JavaScript cannot read. Orders are never stored locally — they are read from
`/api/orders/my-orders`.
