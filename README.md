# Lowza — Vercel-ready demo

ابدأ من **DEPLOY-AR.md** للشرح العربي خطوة بخطوة.

This is a branded, unofficial single-venue ordering demo. It replaces the earlier Python/SQLite package; it is not an add-on to it. It has not been deployed to the user's Vercel account from this workspace.

## Version 2 fixes
- A build-generated static `public/catalog.json` makes prices, search, product customization and cart browsing independent of backend configuration.
- Missing configuration shows a persistent notice; ordering is explicitly disabled, never faked or stored locally as successful orders.
- Maps button now uses the original place-specific Google Maps URL supplied by the user, not a coordinate search.
- Static JS/CSS references include a version marker for the replacement deployment.

## Stack
- Static Arabic responsive frontend in `public/`.
- A shared Vercel Node.js Function in `api/index.js`; related routes are dispatched within it.
- PostgreSQL through parameterized `pg` queries; no SQLite, filesystem persistence, or in-memory order fallback.
- `vercel.json` configures API rewrites, `/cashier`, `/setup`, and stable table links `/t/:token`.
- Local-only dev server in `scripts/dev.mjs`, not used by Vercel.

## Required environment
`DATABASE_URL`, `SESSION_SECRET` (random, >=32 characters), `CASHIER_PIN` (private, >=6 characters).
Optional: `PUBLIC_URL` for stable QR destination; `PORT` for local dev.
Use a fresh demo PostgreSQL database. Tables use the `lowza_` prefix and are created automatically, serialized using a PostgreSQL advisory lock. The database role needs first-run schema/table-creation permission. Do not put real credentials in Git or frontend assets. `.env.example` contains placeholders only.

## Local development
Node 22 or 24 recommended (the used APIs also run on Node 20.20).

```sh
npm ci
# Copy .env.example to .env and supply your private database/secret/PIN values.
npm run dev
```

Open `http://localhost:3000/setup`, `/`, or `/cashier`. The root contains all deploy files; upload the whole project, not `public` alone.

## Build and tests
```sh
npm run build
npm test
```

The build checks required files and JavaScript syntax; it does not connect to a user's database. Unit tests cover signed stateless cashier sessions and setup failure behavior. Integration tests are opt-in and **refuse non-local database URLs**:

```sh
TEST_ALLOW_DATABASE=1 npm test
```

They require a local PostgreSQL database configured in `.env`, and table 6 must not have an active session. Test records are deleted by their session IDs. Tests cover two customers, customer isolation, transaction-based idempotency under concurrent submissions, session lifecycle, server-side prices, stale-session rejection, bill validation, per-session loyalty and reward reserve/cancel/redeem. A browser workflow was also exercised locally: setup, local secret generator, PIN login/logout, reload persistence, table/order/settlement, loyalty and mobile overflow checks.

## Deployment model
Static files are served by Vercel. Each API invocation can run on a different instance, with PostgreSQL as the shared state. Cashier cookies are HMAC-signed with the environment's stable `SESSION_SECRET`, not an ephemeral per-process admin token. The 8-hour cookie is HttpOnly, SameSite=Lax, and Secure on Vercel/HTTPS. A database-backed per-network login throttle restricts PIN attempts. No actual cloud deployment is claimed by local tests.

Use a pooled Postgres URL when available and preserve the provider's TLS parameters; do not disable certificate validation. `pg` maintains a small, short-idle pool per instance. Production use needs provider-specific connection budgeting and load tests.

## Preserved demo features
- 8 illustrative products, sizes/extras, search and individual carts.
- 6 persistent random table links; QR and optional NFC use the same destination.
- Staff-opened sessions with per-visit code, guest participants, and private customer history.
- Order acceptance/preparation and one aggregated bill per table session.
- Closing rechecks total and rejects unprepared orders; session rows serialize mutations.
- Each paid session with positive purchases counts once per guest; 3 sessions earn a soft-serve reward for a subsequent order.
- Reward booking is serialized per guest to avoid double-spending across sessions; cancellations release reservations.
- Official social links as supplied by the user; no invented TikTok account.
- Polling approximately every 3 seconds while the tab is visible; this consumes API/database quota and is not a guaranteed real-time channel.

## Important limits
Unofficial proposal only; no real payments, taxes, POS integration, staff roles, stock controls, OTP, or verified customer accounts. Individual food images are AI-generated placeholders; prices, sizes and descriptions are illustrative. Guest identity is browser-cookie based; changing/clearing the browser loses identity. Table codes are not proof of physical presence. The public menu/API are not a production-hardened system. Protection against general abuse, comprehensive rate limiting, session expiry/cleanup, order-volume limits, privacy/consent flows, encrypted backups, monitoring, alerting, availability, accounting, and live restaurant workflows need review before production. Login-attempt records and session/order data need an explicit retention policy. The cashier PIN is a demo control, not full business-grade IAM.

The latest 20 closed bills and latest 100 customer orders are displayed; these are not complete accounting reports. Preview and production share data if configured with the same database. Use separate databases/branches for isolation. Data from the older SQLite demo is not migrated by this package.
