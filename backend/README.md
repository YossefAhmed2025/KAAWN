# KAWN — Backend API

Backend for **KAWN**, a futuristic digital exhibition and e-commerce platform for robots, smart
devices and inventions.

JavaScript (ES Modules) only — there is no TypeScript anywhere in this project.

| | |
|---|---|
| Runtime | Node.js ≥ 18.18 (built and tested on v20.20.1) |
| Framework | Express 5 |
| Database | PostgreSQL 18 |
| ORM | Prisma 6 |
| Auth | JWT in an httpOnly cookie, with a Bearer fallback |
| Hashing | bcrypt (cost 12) |
| Validation | Zod 4 |
| Uploads | Multer (local staging; object storage ready) |

---

## 1. Folder structure

```text
backend/
├── prisma/
│   ├── schema.prisma              # 7 models, 5 enums, indexes, relations
│   ├── seed.js                    # idempotent seeder
│   └── seed-data.js              # 8 categories, 24 products (3 per category)
│
├── src/
│   ├── config/
│   │   ├── database.js            # shared PrismaClient + connect/disconnect
│   │   └── environment.js         # Zod-validated env, fails fast on bad config
│   │
│   ├── controllers/               # HTTP layer only: read req, call service, send envelope
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── category.controller.js
│   │   ├── product.controller.js
│   │   ├── cart.controller.js
│   │   ├── order.controller.js
│   │   ├── admin.controller.js
│   │   └── upload.controller.js
│   │
│   ├── services/                  # business logic + all database access
│   │   ├── auth.service.js
│   │   ├── user.service.js
│   │   ├── category.service.js
│   │   ├── product.service.js
│   │   ├── cart.service.js
│   │   ├── order.service.js       # the transactional checkout
│   │   ├── admin.service.js       # dashboard aggregates
│   │   └── storage.service.js     # asset URL strategy (local -> R2/Supabase)
│   │
│   ├── routes/
│   │   ├── index.js               # mounts everything under /api
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── category.routes.js
│   │   ├── product.routes.js
│   │   ├── cart.routes.js
│   │   ├── order.routes.js
│   │   └── admin.routes.js        # authenticate + requireAdmin at router level
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js     # authenticate, optionalAuthenticate
│   │   ├── admin.middleware.js    # requireAdmin
│   │   ├── validate.middleware.js # Zod -> replaces req.body/query/params
│   │   ├── error.middleware.js    # 404 + centralized error handler
│   │   ├── rateLimit.middleware.js
│   │   └── upload.middleware.js   # multer config
│   │
│   ├── validators/
│   │   ├── common.validator.js
│   │   ├── auth.validator.js
│   │   ├── user.validator.js
│   │   ├── category.validator.js
│   │   ├── product.validator.js
│   │   ├── cart.validator.js
│   │   └── order.validator.js
│   │
│   ├── utils/
│   │   ├── ApiError.js            # client-safe error class
│   │   ├── apiResponse.js         # the one response envelope
│   │   ├── asyncHandler.js
│   │   ├── generateToken.js       # sign/verify + cookie handling
│   │   └── helpers.js             # slugs, order numbers, Decimal serialization
│   │
│   ├── app.js                     # Express app: security, CORS, parsing, routes
│   └── server.js                  # boot, DB preflight, graceful shutdown
│
├── tests/
│   └── api.test.js                # integration suite against real HTTP + real DB
│
├── docs/
│   └── kawn-api.postman_collection.json
│
├── .env.example
├── .env                           # gitignored, created locally
├── .gitignore
├── package.json
└── README.md
```

**Layering rule:** routes → middleware → controller → service → Prisma. Controllers never touch
Prisma; services never touch `req`/`res`.

---

## 2. Database schema and relationships

### Enums

| Enum | Values |
|---|---|
| `Role` | `USER`, `ADMIN` |
| `OrderStatus` | `PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED` |
| `PaymentMethod` | `CASH_ON_DELIVERY`, `MOCK_PAYMENT` |
| `PaymentStatus` | `PENDING`, `PAID`, `FAILED`, `REFUNDED` |
| `Model3DFormat` | `GLB`, `GLTF`, `USDZ`, `FBX`, `OBJ` |

### Relationships

```text
User 1───N CartItem N───1 Product N───1 Category
  │                          │
  │                          ├──N ProductImage        (onDelete: Cascade)
  │                          │
  └──N Order 1───N OrderItem ┘                        (productId onDelete: SetNull)
```

| Relation | On delete | Why |
|---|---|---|
| `Product.category` → Category | **Restrict** | Deleting a category must not wipe the catalogue. The API returns 409 and asks you to move the products or deactivate the category. |
| `ProductImage.product` → Product | **Cascade** | Gallery images are owned by the product and have no meaning without it. |
| `CartItem.user` → User | **Cascade** | A cart is session-like state, worthless after the account is gone. |
| `CartItem.product` → Product | **Cascade** | A cart line pointing at a removed product is meaningless. |
| `Order.user` → User | **Restrict** | Orders are financial records. Deleting a user must not silently erase them. |
| `OrderItem.order` → Order | **Cascade** | Line items belong to their order. |
| `OrderItem.product` → Product | **SetNull** | The line item survives with its snapshot even if the product is removed. |

### Historical price and name preservation

`OrderItem` intentionally duplicates `productName`, `productImage` and `unitPrice` from `Product`.
This is not denormalization by accident — it is the point. Once an order is placed, renaming a
product, changing its price or deleting it entirely leaves that order exactly as the customer
bought it. `productId` is kept as a nullable soft link for "reorder" and best-seller reporting.

### Monetary values

Every money column is `Decimal(12,2)` in PostgreSQL — never a float. All arithmetic runs through
`Prisma.Decimal` (`toMoney()` in `src/utils/helpers.js`) with `ROUND_HALF_UP` to two places.

At the response boundary `serializeDecimals()` converts Decimals to JSON **numbers**, so the React
client receives `1500.5` rather than `"1500.5"` or `{ s: 1, e: 3, d: [...] }`.

### Indexes

| Table | Indexes |
|---|---|
| `users` | unique `email`; `role`; `createdAt` |
| `categories` | unique `slug`; `isActive` |
| `products` | unique `slug`; `categoryId`; `isActive`; `isFeatured`; `price`; `createdAt`; composite `(isActive, categoryId)` |
| `product_images` | composite `(productId, sortOrder)` |
| `cart_items` | **unique `(userId, productId)`**; `userId` |
| `orders` | unique `orderNumber`; composite `(userId, createdAt)`; `status`; `paymentStatus`; `createdAt` |
| `order_items` | `orderId`; `productId` |

The unique `(userId, productId)` index on `cart_items` is what makes duplicate cart entries
*impossible at the database level*, not merely unlikely. Adding the same product twice increments
the existing row via `upsert`.

---

## 3. Token handling strategy

**Both** a cookie and a header are supported, deliberately.

**Primary — httpOnly cookie.** On register and login the signed JWT is written to a cookie named
`kawn_token` with `httpOnly: true`, `sameSite: 'lax'` in development / `'none'` in production, and
`secure: true` in production. JavaScript in the browser cannot read it, so a successful XSS on the
React app still cannot exfiltrate the token — which is the main thing `localStorage` gets wrong.

**Fallback — `Authorization: Bearer <token>`.** The token is *also* returned in the response body
so Postman, the test suite, mobile clients and server-to-server callers can work without a cookie
jar. `extractToken()` checks the cookie first, then the header.

Browsers should use the cookie and ignore the body token.

**What this requires from CORS:** a wildcard origin is rejected by browsers whenever credentials are
included, so `app.js` uses an explicit origin allowlist from `FRONTEND_URL` plus
`credentials: true`. The React app must send `credentials: 'include'` on every request.

**JWT payload** carries only `sub` (user id) and `role` — never an email or any personal data, since
a JWT body is readable by anyone holding the token. On every authenticated request the user is
re-read from the database, so a deleted account or a changed role takes effect immediately rather
than whenever the token expires.

**Trade-off, stated plainly:** these are stateless access tokens with no refresh/rotation flow.
A stolen token stays valid until `JWT_EXPIRES_IN` elapses (default `1d`). A refresh-token table with
server-side revocation is the natural next step; it was left out because it was not in scope.
Changing a password clears the session cookie and forces a fresh login.

---

## 4. API endpoints

Base URL: `http://localhost:5000`

### Response envelope

Success:
```json
{ "success": true, "message": "Products retrieved successfully", "data": [], "pagination": {} }
```

Error:
```json
{ "success": false, "message": "Validation failed", "errors": [{ "field": "email", "message": "..." }] }
```

`pagination` is `{ page, limit, total, totalPages, hasNextPage, hasPrevPage }`.

### System

| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/api/health` | Public | Real DB ping + latency. 503 if PostgreSQL is unreachable. |
| GET | `/api` | Public | Machine-readable endpoint index. |

### Authentication

| Method | Path | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/logout` | Public |
| GET | `/api/auth/me` | Authenticated |

### Users

| Method | Path | Access |
|---|---|---|
| GET | `/api/users/profile` | Authenticated |
| PATCH | `/api/users/profile` | Authenticated — `fullName`, `phone` only |
| PATCH | `/api/users/change-password` | Authenticated |

### Categories

| Method | Path | Access |
|---|---|---|
| GET | `/api/categories` | Public |
| GET | `/api/categories/:slug` | Public |
| POST | `/api/admin/categories` | Admin |
| PATCH | `/api/admin/categories/:id` | Admin |
| DELETE | `/api/admin/categories/:id` | Admin — 409 while products reference it |

### Products

| Method | Path | Access |
|---|---|---|
| GET | `/api/products` | Public |
| GET | `/api/products/featured` | Public |
| GET | `/api/products/:slug` | Public |
| GET | `/api/admin/products` | Admin — can include inactive |
| GET | `/api/admin/products/:id` | Admin |
| POST | `/api/admin/products` | Admin |
| PATCH | `/api/admin/products/:id` | Admin |
| DELETE | `/api/admin/products/:id` | Admin — archives if ordered |

`GET /api/products` query parameters:

| Param | Values | Notes |
|---|---|---|
| `page`, `limit` | ints, `limit` ≤ 100 | default `1`, `12` |
| `search` | string | matches name, short description, description (case-insensitive) |
| `category` | category slug | |
| `categoryId` | cuid | |
| `minPrice`, `maxPrice` | numbers | 422 if `minPrice > maxPrice` |
| `inStock` | `true` / `false` | |
| `featured` | `true` / `false` | |
| `has3DModel` | `true` / `false` | filters on `model3DUrl IS NOT NULL` |
| `sort` | `newest`, `oldest`, `price_asc`, `price_desc`, `name_asc`, `name_desc`, `featured` | default `newest` |
| `includeInactive` | `true` / `false` | **honoured for admins only** — silently ignored otherwise |

Public callers only ever see active products in active categories.

### Cart

| Method | Path | Access |
|---|---|---|
| GET | `/api/cart` | Authenticated |
| POST | `/api/cart/items` | Authenticated |
| PATCH | `/api/cart/items/:id` | Authenticated |
| DELETE | `/api/cart/items/:id` | Authenticated |
| DELETE | `/api/cart` | Authenticated |

Every cart response includes a server-computed `summary` (`itemCount`, `totalQuantity`,
`subtotal`), an `issues` array flagging stale lines (`OUT_OF_STOCK`, `INSUFFICIENT_STOCK`,
`PRODUCT_UNAVAILABLE`) and an `isCheckoutReady` boolean.

### Orders

| Method | Path | Access |
|---|---|---|
| POST | `/api/orders` | Authenticated |
| GET | `/api/orders/my-orders` | Authenticated |
| GET | `/api/orders/:id` | Authenticated — own orders only |

### Admin orders, dashboard, users, uploads

| Method | Path | Access |
|---|---|---|
| GET | `/api/admin/orders` | Admin |
| GET | `/api/admin/orders/:id` | Admin |
| PATCH | `/api/admin/orders/:id/status` | Admin |
| GET | `/api/admin/dashboard/stats` | Admin |
| GET | `/api/admin/users` | Admin |
| PATCH | `/api/admin/users/:id/role` | Admin |
| GET | `/api/admin/uploads/info` | Admin |
| POST | `/api/admin/uploads` | Admin — one file, field `file` |
| POST | `/api/admin/uploads/batch` | Admin — up to 10 files, field `files` |

`GET /api/admin/dashboard/stats` returns:

```json
{
  "totals":  { "users", "admins", "customers", "products", "activeProducts",
               "outOfStockProducts", "categories", "orders", "pendingOrders" },
  "revenue": { "total", "pipeline", "paidOrders", "averageOrderValue" },
  "recentOrders": [ { "orderNumber", "total", "status", "user", "itemCount", ... } ],
  "bestSellingProducts": [ { "name", "unitsSold", "revenue", ... } ],
  "statusBreakdown": [ { "status", "count", "value" } ]
}
```

`revenue.total` is money actually collected (`paymentStatus = PAID`, not cancelled).
`revenue.pipeline` includes unpaid cash-on-delivery orders still in flight.
Best sellers are derived from `OrderItem`, so a renamed or deleted product still reports correctly.

### Order status transitions

```text
PENDING    -> CONFIRMED | CANCELLED
CONFIRMED  -> PROCESSING | CANCELLED
PROCESSING -> SHIPPED | CANCELLED
SHIPPED    -> DELIVERED | CANCELLED
DELIVERED  -> (final)
CANCELLED  -> (final)
```

Any other transition returns 400. Cancelling restores stock. Marking `DELIVERED` settles a pending
cash-on-delivery payment to `PAID`.

---

## 5. Order processing

`POST /api/orders` runs entirely inside **one interactive Prisma transaction**
(`src/services/order.service.js`):

1. Authentication is verified by middleware.
2. The cart rows are re-read **inside** the transaction.
3. Each product is re-checked: still active, category still active, stock sufficient.
4. **Prices come from the product rows**, never from the request. The order schema is `.strict()`,
   so sending `total`, `subtotal` or `price` returns 422 rather than being quietly ignored.
5. Subtotal is summed in `Decimal`; shipping is a flat `SHIPPING_FLAT_RATE`, free at or above
   `FREE_SHIPPING_THRESHOLD`.
6. The order row is created with a unique `orderNumber` (`KAWN-YYYYMMDD-XXXXXX`).
7. Line items are created as snapshots of name, image and unit price.
8. Stock is decremented with a **compare-and-set** guard:
   ```js
   updateMany({ where: { id, stock: { gte: quantity } }, data: { stock: { decrement: quantity } } })
   ```
   If a concurrent order consumed the units between read and write, zero rows match and the whole
   transaction aborts — the API cannot oversell.
9. The cart is emptied.

Any throw rolls everything back. There is no state in which stock is decremented without an order,
an order exists without its items, or the cart is cleared after a failure.

**Payment:** `CASH_ON_DELIVERY` starts at `paymentStatus: PENDING` and settles on delivery.
`MOCK_PAYMENT` settles to `PAID` immediately so the frontend can exercise the paid path in
development. No real payment gateway is integrated.

---

## 6. 3D product assets

PostgreSQL stores **only URLs**. No GLB or GLTF binary is ever written to the database.

| Column | Purpose |
|---|---|
| `Product.mainImage` | primary product image URL |
| `Product.model3DUrl` | nullable URL of the 3D asset |
| `Product.model3DFormat` | `GLB` / `GLTF` / `USDZ` / `FBX` / `OBJ` |
| `ProductImage.imageUrl` | additional gallery images, ordered by `sortOrder` |

A `model3DUrl` without a `model3DFormat` is rejected with 422 — a viewer that cannot tell the format
fails silently, which is worse than a clear error. Send `""` for both to clear them.

**Storage path.** `src/services/storage.service.js` isolates URL construction behind one driver
boundary. Today's driver is `local`: admin uploads land in `backend/uploads/{images,models}/` with
randomized filenames and are served from `/uploads` with the correct MIME types
(`model/gltf-binary`, `model/gltf+json`) so three.js can load them cross-origin. Switching to
Supabase Storage or Cloudflare R2 means implementing one `remote` driver — no schema change and no
API change, because every asset was referenced by URL from the first version.

**Seeded products have `model3DUrl: null` on purpose.** No real GLB asset exists yet, and inventing
a URL would mean the viewer breaks with a 404 instead of cleanly showing no 3D model. Attach real
URLs via `PATCH /api/admin/products/:id` once the assets exist.

---

## 7. Environment variables

Copy `.env.example` to `.env` and fill it in. `.env` is gitignored.

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `PORT` | no | `5000` | HTTP port |
| `NODE_ENV` | no | `development` | `development` / `test` / `production` |
| `DATABASE_URL` | **yes** | — | PostgreSQL connection string |
| `JWT_SECRET` | **yes** | — | min 32 chars; boot fails otherwise |
| `JWT_EXPIRES_IN` | no | `1d` | token lifetime |
| `COOKIE_NAME` | no | `kawn_token` | auth cookie name |
| `FRONTEND_URL` | no | `http://localhost:5173` | CORS allowlist, comma-separated |
| `SEED_ADMIN_EMAIL` | seed only | — | dev admin email |
| `SEED_ADMIN_PASSWORD` | seed only | — | dev admin password; **never hardcoded** |
| `SEED_ADMIN_NAME` | seed only | `KAWN Administrator` | dev admin name |
| `SHIPPING_FLAT_RATE` | no | `50` | flat shipping fee |
| `FREE_SHIPPING_THRESHOLD` | no | `5000` | subtotal at which shipping becomes free |
| `UPLOAD_DIR` | no | `uploads` | local staging directory |
| `MAX_UPLOAD_SIZE_MB` | no | `10` | per-file upload limit |
| `TRUST_PROXY` | no | `false` | set `true` behind Nginx/Render/Railway |

`src/config/environment.js` validates all of this with Zod at boot and **exits with a clear message
naming the offending variables** (never their values) if anything is wrong. A `JWT_SECRET` still
containing a placeholder refuses to start in production.

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

---

## 8. Setup

### Prerequisites

- Node.js ≥ 18.18
- PostgreSQL ≥ 14 (built against 18)

### Install

```bash
cd backend
npm install
```

### Configure

```bash
cp .env.example .env
```

Then edit `.env`: set `DATABASE_URL`, a generated `JWT_SECRET`, and `SEED_ADMIN_PASSWORD`.

URL-encode special characters in the DB password: `@` → `%40`, `:` → `%3A`, `/` → `%2F`,
`#` → `%23`, `?` → `%3F`.

### Create the database

```bash
# Windows (PostgreSQL 18 default install path)
& "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -U postgres kawn_db

# macOS / Linux
createdb -U postgres kawn_db
```

Or from inside `psql`:

```sql
CREATE DATABASE kawn_db;
```

### Migrate

```bash
npm run prisma:migrate        # development: creates and applies a migration
npm run prisma:deploy         # production: applies existing migrations only
```

### Seed

```bash
npm run db:seed
```

Creates 8 categories, 24 products (3 per category) with galleries, and the development admin from
`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`. Safe to run repeatedly — every write is an upsert keyed
on a unique column, so re-running updates rather than duplicating. Existing `stock` is preserved on
re-seed so it cannot undo real order decrements or admin inventory edits. If
`SEED_ADMIN_PASSWORD` is unset the admin step is skipped with an explanation rather than inventing
a credential.

### Run

```bash
npm run dev        # node --watch, auto-restart
npm start          # production
```

The server refuses to start if PostgreSQL is unreachable, and prints a diagnostic checklist instead
of serving confusing 500s.

### All commands

| Command | Purpose |
|---|---|
| `npm install` | install dependencies |
| `npm run dev` | dev server with auto-restart |
| `npm start` | production server |
| `npm run prisma:generate` | regenerate Prisma Client |
| `npm run prisma:migrate` | create + apply a dev migration |
| `npm run prisma:deploy` | apply migrations in production |
| `npm run prisma:studio` | browse the database in a GUI |
| `npm run prisma:reset` | **destructive** — drop, re-migrate, re-seed |
| `npm run db:seed` | seed the catalogue and dev admin |
| `npm run db:setup` | migrate + seed in one step |
| `npm test` | integration suite (needs a migrated, seeded DB) |
| `npm run test:verbose` | same, with per-test output |

---

## 9. Testing

`tests/api.test.js` is an integration suite, not a set of mocks. It boots the real Express app on an
ephemeral port, speaks real HTTP to it, and reads and writes real PostgreSQL through Prisma. It uses
the built-in `node:test` runner — no extra dependency.

```bash
npm run prisma:migrate && npm run db:seed    # prerequisites
npm test
```

Coverage:

| Area | What is asserted |
|---|---|
| Health / envelope | live DB ping; 404 shape; malformed JSON → 400 not a crash |
| Registration | success; no bcrypt hash anywhere in the response; httpOnly cookie set; duplicate email → 409; weak password and bad email → field-level 422; a client-sent `role` cannot escalate |
| Login | success; wrong password → 401; unknown email returns an *identical* message (no user enumeration); admin login |
| Authorization | 5 protected routes → 401 without a token; tampered token → 401; 5 admin routes → 403 for a USER; admin token accepted |
| Category CRUD | create with derived slug; public list; read by slug; update; 404 on unknown slug; inactive hidden publicly but visible to admin |
| Product CRUD | create with specs/features/gallery; `compareAtPrice ≤ price` → 422; `model3DUrl` without format → 422, with format → 200; unknown category → 400; detail by slug; update; inactive hidden publicly, visible to admin |
| Filtering | pagination block; search; category filter; price range; inverted range → 422; `price_asc`/`price_desc` ordering actually verified; featured; unknown sort → 422; `includeInactive` ignored for anonymous callers |
| Cart | empty cart; server-computed subtotal; **duplicate add increments instead of duplicating**; over-stock → 409; zero/negative quantity → 422; another user's cart item → 404; unknown product → 404; remove; clear |
| Orders | empty cart → 400; full order with snapshot line items and verified stock decrement; cart emptied; **client-supplied `total` → 422**; incomplete address → 422; free-shipping threshold; `MOCK_PAYMENT` settles to PAID; another customer's order → 404 |
| **Transaction rollback** | two products in one cart, the second with stock reduced behind the cart's back → 409, **no order row created**, the healthy product's stock unchanged, and the cart *not* cleared |
| Admin orders | list with customer details; read by id; valid transition; invalid transition → 400; unknown status → 422; **cancelling restores stock** |
| Dashboard | real aggregate shapes and types |
| Profile | read/update; `email` and `role` rejected → 422; wrong current password → 401; password change invalidates the old password and the new one works |
| Delete semantics | category with products → 409; ordered product archived not deleted; never-ordered product hard-deleted |
| Logout | auth cookie cleared |

Everything the suite creates is namespaced with a random per-run suffix and removed in teardown, so
it is safe to run against a seeded development database.

### Last recorded run

Executed 2026-11-28 against PostgreSQL 18.1 on `localhost:5432`, database `kawn_db`, after
`prisma migrate dev` and `db:seed`:

```
1..14
# tests 70
# suites 14
# pass 70
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 4185.4387
```

All 14 suites passed. Row counts before and after the run were identical
(8 categories, 24 products, 48 images, 1 user, 0 orders, 0 cart items), confirming teardown is
complete.

One bug was found and fixed by this run: `updateProductSchema` carried no cross-field check, so a
`PATCH` that set `model3DUrl` without `model3DFormat` was accepted even though the equivalent
`POST` was rejected. The invariant is now enforced in `updateProduct()` against the *merged*
state rather than in the validator, which means updating the URL of an already-formatted model
still works, and clearing the URL also clears the now-meaningless format.

### Postman

`docs/kawn-api.postman_collection.json` — 48 requests across 12 folders, including deliberate
failure cases (401, 403, 409, 422). Import it, set `baseUrl`, then run **Auth → Login**; test
scripts capture `token`, `adminToken`, `categoryId`, `productId`, `cartItemId` and `orderId`
into collection variables automatically.

For the admin requests, use `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` from your `.env`. The
collection ships with a placeholder, not a real credential.

---

## 10. Connecting the React frontend

### Vite environment

`frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### Axios instance

`credentials`/`withCredentials` is **mandatory** — it is what sends the httpOnly auth cookie.

```js
// src/lib/api.js
import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,          // sends and receives the kawn_token cookie
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response.data,     // unwrap the { success, message, data } envelope
  (error) => {
    const payload = error.response?.data;
    return Promise.reject({
      message: payload?.message ?? 'Network error. Please try again.',
      errors: payload?.errors ?? [],
      status: error.response?.status,
    });
  },
);
```

With `fetch` instead:

```js
const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/login`, {
  method: 'POST',
  credentials: 'include',          // required
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password }),
});
```

### Session restore

The token is in an httpOnly cookie, so the React app cannot read it — and does not need to. On
mount, call `GET /api/auth/me`: a 200 means the session is live, a 401 means it is not.

```js
useEffect(() => {
  api.get('/auth/me')
    .then((res) => setUser(res.data.user))
    .catch(() => setUser(null))
    .finally(() => setLoading(false));
}, []);
```

### CORS checklist

1. `FRONTEND_URL` in `backend/.env` must match the Vite origin exactly, e.g.
   `http://localhost:5173`. Comma-separate several origins.
2. Every request needs `withCredentials: true` / `credentials: 'include'`.
3. In development any `localhost`/`127.0.0.1` port is accepted, so changing the Vite port will not
   break you.
4. In production set `NODE_ENV=production` — cookies then become `secure: true` + `SameSite=None`,
   which **requires HTTPS on both** the API and the frontend.

### Money and 3D fields

Monetary fields arrive as JSON numbers (`1500.5`), already rounded to 2 decimals — format them
directly with `Intl.NumberFormat`.

For the 3D viewer, guard on both fields:

```jsx
{product.model3DUrl && product.model3DFormat === 'GLB' ? (
  <ModelViewer url={product.model3DUrl} />
) : (
  <img src={product.mainImage} alt={product.name} />
)}
```

Seeded products have `model3DUrl: null`, so the fallback path is the one you will see until real
assets are attached.

---

## 11. Security summary

- Passwords hashed with bcrypt at cost 12; the `password` column is excluded from every query via a
  shared `publicUserSelect`, so a hash cannot reach a response even by accident.
- JWT in an httpOnly cookie; payload carries no personal data; the user is re-read from the database
  on every request so role changes and deletions take effect immediately.
- Self-registration always creates `USER`. Admins come from the seed or from another admin. An admin
  cannot change their own role.
- Every input validated with Zod; schemas are `.strict()`, so unexpected keys are **rejected**, not
  ignored — which is what blocks client-supplied prices and role fields.
- Validated output replaces `req.body`/`query`/`params`, so a controller cannot read an unvalidated
  value.
- Admin routes apply `authenticate` + `requireAdmin` at router level, so a newly added route cannot
  be left unprotected by omission.
- `includeInactive` is honoured only for admins; a USER cannot reveal hidden catalogue rows.
- Cross-tenant reads return **404, not 403**, so order and cart ids cannot be probed.
- Login returns an identical error for an unknown email and a wrong password, and still runs a
  bcrypt comparison against a generated dummy hash to keep timing roughly constant.
- Helmet security headers; explicit CORS allowlist with credentials; `x-powered-by` disabled.
- Rate limiting: global, plus tighter limits on auth, checkout and uploads (relaxed outside
  production so local work and tests are not throttled).
- Uploads restricted by MIME type and extension, size-capped, stored under randomized filenames; the
  upload directory is not browsable.
- Stack traces never leave the server in production; unexpected errors are logged server-side and
  returned as a generic 500.
- `.env` is gitignored and `.env.example` contains no real values.

### Known limitations

These are deliberate scope boundaries, not oversights:

- No refresh-token rotation or server-side revocation list (see §3).
- No email verification or password-reset flow — both need an email provider.
- No real payment gateway; `MOCK_PAYMENT` is a development stand-in.
- Uploads stage to local disk; the object-storage driver is prepared but not implemented.
- `npm audit` reports 4 high-severity advisories inside the **dev-only** `prisma` CLI
  (`@prisma/config` → `effect`, `deepmerge-ts`). They do not affect the runtime dependency tree —
  `@prisma/client` is clean. Clearing them requires Prisma 7, which mandates a
  **TypeScript** config file and so was ruled out by this project's JavaScript-only constraint.
