# KAWN — Fulfilment

The staff dashboard: where orders placed on the storefront are accepted, packed
and dispatched.

```bash
npm install
npm run dev       # http://localhost:5174
npm run build
npm run preview
```

Needs the API running on `http://localhost:5000` (see [`../backend/README.md`](../backend/README.md)).
Set `VITE_API_URL` in a `.env` only if it lives somewhere else.

React 19 · Vite · JavaScript (ESM, `.jsx`) · React Router · Recharts.

## Signing in

Use the admin account the backend seed creates, from `SEED_ADMIN_EMAIL` and
`SEED_ADMIN_PASSWORD` in `backend/.env`. If that password was left blank the
seed skips the admin step rather than inventing a credential — set it and
re-run `npm run db:seed` in `backend/`.

Fulfilment has its own sign-in page even though it shares the API's session
cookie, because it is reached at its own address and a staff member arriving
here should not have to go through the storefront first.

Being signed in is not enough: every route this app calls is behind
`authenticate` **and** `requireAdmin` on the server. A customer who finds this
URL gets 403s, not a dashboard — the guard is the API's, not the UI's.

## Pages

| Route | Page |
|---|---|
| `/` | Overview — revenue, pipeline, order counts, status breakdown, top products, latest arrivals |
| `/orders` | Every order, filterable by status and searchable by order number or customer |
| `/orders/:id` | One order: items, totals, shipping address, and the status control |
| `/shipping` | The dispatch desk — what is waiting, what is being packed, what is in transit |

## The order lifecycle

An order moves through fixed stages, and the server enforces which move is legal:

```
PENDING ──> CONFIRMED ──> PROCESSING ──> SHIPPED ──> DELIVERED
   │            │              │             │
   └────────────┴──────────────┴─────────────┴──> CANCELLED
```

`DELIVERED` and `CANCELLED` are terminal. Two things happen automatically:

- **Cancelling** an order returns its units to stock, in the same transaction as
  the status change, so inventory is never lost to a cancellation. A paid order
  is marked `REFUNDED`.
- **Delivering** a cash-on-delivery order settles its payment to `PAID`.

An illegal transition is refused by the API with the list of moves that *are*
allowed, so the dashboard cannot put an order into a state the business rules
do not have.

## Numbers on the overview

Revenue counts only money actually collected: cancelled orders are excluded, and
so is a cash-on-delivery order that has not been paid yet. **Pipeline** is the
wider figure that includes those unpaid orders still in flight. Best sellers are
derived from the order line items, which hold a snapshot of the product at the
time of sale, so a renamed or deleted product still reports correctly.
