# KAWN

A futuristic digital exhibition and storefront: browse a catalogue of robots, vehicles,
energy hardware and smart-home devices, inspect any of them in real-time 3D, and
place an order that staff pick up in a fulfilment dashboard.

```
Web_Project/
├── frontend/     React 19 + Vite + Tailwind — the public storefront      :5173
├── admin/        React 19 + Vite — the staff fulfilment dashboard        :5174
├── backend/      Node + Express 5 + PostgreSQL + Prisma — the API        :5000
├── 3D_Products/  source assets for the GLB models
└── _archive/     earlier builds, kept for reference
```

Everything is **JavaScript (ES Modules)**. There is no TypeScript and no build
step on the server.

---

## Running it

You need **Node ≥ 18.18** (developed on v20.20.1) and a **PostgreSQL** server.

### 1. The API

```bash
cd backend
npm install
cp .env.example .env          # then fill in DATABASE_URL and JWT_SECRET
npm run db:setup              # migrate, create the admin, load the catalogue
npm run dev                   # http://localhost:5000
```

`JWT_SECRET` must be at least 32 characters. Generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

The server refuses to start if the database is unreachable or the environment is
invalid, and tells you which variable is wrong — it never boots half-configured.
Check it with `curl http://localhost:5000/api/health`, which reports real
database reachability rather than a hardcoded `ok`.

### 2. The storefront

```bash
cd frontend
npm install
npm run dev                   # http://localhost:5173
```

### 3. The fulfilment dashboard

```bash
cd admin
npm install
npm run dev                   # http://localhost:5174
```

Sign in with the admin account created by the seed — the one whose email and
password you put in `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`. If you left
`SEED_ADMIN_PASSWORD` blank the seed skips the admin step on purpose rather than
inventing a credential; set it and re-run `npm run db:seed`.

Neither React app needs a `.env` unless the API is somewhere other than
`http://localhost:5000/api`.

---

## How the three fit together

The catalogue is **authored on the frontend**, in `frontend/src/data/`. Those
files are the single source of truth for what the shop sells, because each
product carries the GLB the 3D viewer loads, and maintaining that twice would
guarantee the two drift apart.

`npm run db:seed:storefront` mirrors those files into PostgreSQL, reusing each
product's id verbatim, so a product id in the browser is the same string the API
and the database know it by.

Everything that has to be trustworthy comes from the API instead:

| Concern | Where it lives | Why |
|---|---|---|
| Catalogue (names, prices, models) | `frontend/src/data/`, mirrored to Postgres | model-first, authored by hand |
| Accounts and sessions | API, httpOnly cookie | a token JavaScript can read is a token XSS can steal |
| Cart | browser `localStorage`, pushed to the API at checkout | survives a reload without an account |
| Orders, stock, totals | API only | **every price is recomputed server-side** |
| Fulfilment | API, admin-only routes | guarded by role, not by hiding the UI |

The checkout never sends a price. The server re-reads the cart, re-reads each
product row, recomputes every line and the shipping, and decrements stock with a
conditional update — all inside one transaction, so a sold-out race aborts
cleanly instead of overselling.

---

## What's in each folder

Each app has its own README with the detail:

| | |
|---|---|
| [`backend/README.md`](backend/README.md) | schema, all endpoints, token strategy, order processing, testing |
| [`frontend/README.md`](frontend/README.md) | routes, 3D architecture, state, theming |
| [`admin/README.md`](admin/README.md) | the fulfilment workflow and order lifecycle |

---

## Tests

```bash
cd backend && npm test
```

70 integration tests. They are **not mocks**: the suite boots the real Express
app on an ephemeral port, talks to it over real HTTP and reads and writes real
PostgreSQL through Prisma. Everything it creates is namespaced per run and
removed in teardown, so it is safe against a seeded development database.

The two React apps are checked with `npm run build` (both) and `npm run lint`
(frontend, oxlint).

---

## A note on the seed scripts

There are two, and they do different things:

- **`npm run db:seed:storefront`** — mirrors `frontend/src/data/` into Postgres.
  This is the one that matches what the site actually shows.
- **`npm run db:seed`** — plants a separate 24-product demo catalogue from
  `prisma/seed-data.js`, which predates the storefront catalogue and shares no
  slugs or ids with it.

`npm run db:setup` runs **both**, in that order: `db:seed` first, for the admin
account, then `db:seed:storefront`, which replaces the demo catalogue with the
real one and prunes what is left over. That is why the quickstart above is a
single command.

Running `db:seed` **on its own**, against a database the storefront is already
pointed at, will leave the shop showing products the API has never heard of.
Follow it with `db:seed:storefront`, or just use `db:setup`.
