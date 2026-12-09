# KAWN — A Gateway to the Future

A futuristic digital exhibition platform: browse seven technology categories, inspect products in
real-time 3D, add them to a cart, place a demo order and track it from a personal dashboard.
Fully client-side — no backend, no payment processing.

## Run locally

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build
npm run lint      # oxlint
npm run preview   # serve the production build
```

## Stack

React 19 · Vite · TypeScript · React Router · Tailwind CSS v4 (+ custom CSS effects) ·
Three.js · React Three Fiber · Drei · Zustand (persisted to `localStorage`) · Lucide icons ·
self-hosted Inter / Space Grotesk / Orbitron via `@fontsource-variable`.

## Routes

| Route | Page |
|---|---|
| `/` | Home — hero, features, featured, categories, trending, CTA |
| `/categories` | Browse Categories (7 image cards) |
| `/category/:slug`, `/products` | Listing — search, category filter, 4 sort modes |
| `/product/:slug` | Details — gallery, rating, price/discount, specs, qty, cart, favorites, View in 3D |
| `/exhibition`, `/exhibition/:slug` | Interactive 3D viewer — orbit, zoom, reset, fullscreen, info points, view gallery |
| `/cart` → `/checkout` → `/order-success/:id` | Demo shopping flow |
| `/dashboard/*` | Overview, My Orders (+ order tracking timeline), Favorites, Settings, Logout |

## Structure

```
src/
  components/ common · layout · home · categories · products · exhibition · cart · dashboard · art
  pages/      Home, Categories, ProductListing, ProductDetails, Exhibition, Cart, Checkout, OrderSuccess, Dashboard
  data/       products.ts, categories.ts     (swap for an API layer later)
  store/      Zustand stores: cart, favorites, orders, profile, toasts (persisted)
  utils/ hooks/ types.ts
public/models/  drop GLB/GLTF files here (see README inside)
```

## 3D architecture

* Every product has a **procedural Three.js model** (`exhibition/models.tsx`), so nothing depends on external assets.
* To use a real model, add a `.glb` to `public/models/` and set `glbUrl` on the product in `src/data/products.ts`.
  It is auto-centred/scaled; while loading or if it fails, the procedural model is shown.
* Info points are DOM buttons positioned each frame by projecting per-model anchors (`modelConfig.ts`).
  (drei's `<Html>` was deliberately avoided — it re-parents DOM outside React and crashes on unmount under StrictMode.)
* If WebGL is unavailable, or the renderer errors, a static preview with a notice is shown instead.

## Demo data & persistence

Cart, favorites, orders and profile live in `localStorage` (`kawn-cart`, `kawn-favorites`, `kawn-orders`,
`kawn-profile`). Orders survive reloads; tracking status advances automatically over time so each stage can be
previewed. Settings → reset clears all demo data.

## Limitations

* Imagery (hero city, category and product art) is generated in code (SVG/CSS/Three.js), not photography.
* Products use procedural 3D placeholders until real GLB models are supplied.
* Checkout is a demo: no payment, no email is sent, "account" is a local profile.
* The 3D chunk (~300 kB gzip) is code-split and loads only on exhibition routes.
