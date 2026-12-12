# Ember & Oak — Restaurant ordering platform

A premium, responsive single-restaurant ordering experience built with **React + Vite** and **Express + MongoDB/Mongoose**. The repo is split into an independently configurable `client/` and `server/`.

## What is implemented

- Responsive branded storefront: homepage, menu search/category/dietary filters/sorting, offers, product details, about, FAQs, delivery/refund/contact information, cart, wishlist, profile, sign-in/sign-up, checkout, order history and protected admin views.
- Product cards and menu load from the Express catalog API. If the API is unavailable, the client switches to clearly seeded demo menu data so the visual storefront is still usable.
- Persistent browser demo cart and wishlist; server-calculated order item prices and delivery fee on order creation.
- Express REST API, Mongoose schemas, indexes, validation, HttpOnly JWT cookie auth, role middleware, rate limiting, Helmet, CORS controls, error handling and admin audit events.
- Public registration always assigns `user`. There is no public admin registration. Admins are created only through the server provisioning script.
- Admin product CRUD/deactivation, one-product discounts, validated bulk discounts, dashboard counts, customers/orders listing and audit logs.
- Razorpay order creation, server-side signature verification and raw-body signed webhook reconciliation are implemented; configure test credentials to enable payment.
- Mongo-backed mode or a clearly indicated in-memory demo mode when `MONGODB_URI` is omitted.

The restaurant address, phone, opening hours, menu and customer stories in this development build are **sample/demo content**. Replace them with owner-approved information before launch. Razorpay, SMTP, and Cloudinary require the restaurant’s own credentials. Payment is disabled until Razorpay is configured.

## Scope / next implementation phases

This workspace is a runnable first increment, not a claim that every module in the master specification is production-finished. The core storefront, secure role boundary, menu/product/discount APIs, account basics, order snapshots, verified payment endpoints, admin provisioning, reviews and the responsive preview are present. Remaining production modules include persistent server-side cart/wishlist and address book, complete coupon lifecycle and usage locking, full admin CRUD screens for every operation, refunds and reconciliation UI, ingredient-level stock movements, full notification/email templates, complete order receipt/support-ticket experiences, and expanded integration tests. Add these in follow-on phases before a real restaurant launch; the README deployment checklist is not a substitute for the restaurant’s security/payment review.

## Project layout

```text
.
├── client/                 # React 18 + Vite storefront/admin UI
│   ├── public/images/      # Locally bundled generated hero image
│   └── src/{components,context,data,pages,services,styles}
├── server/                 # Express API
│   ├── src/config/         # MongoDB setup
│   ├── src/data/           # Demo data and memory-mode state
│   ├── src/models/         # Mongoose schemas
│   ├── src/middleware/     # JWT authentication and authorization
│   ├── src/routes/         # Auth, catalog, orders, payments, admin
│   ├── src/services/       # Shared price/discount rules
│   └── src/scripts/        # Catalog seed and protected admin provisioning
└── README.md
```

## Run locally

Requirements: Node.js 20+, npm, and (for persistent mode) MongoDB local or Atlas.

```bash
npm install
npm install --prefix client
npm install --prefix server
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Set at least `JWT_ACCESS_SECRET` in `server/.env` to a long random value. For a quick demo, leave `MONGODB_URI` blank; the API starts with ephemeral sample data. For persistent data, set `MONGODB_URI` to your local URI or Atlas connection string, then run:

```bash
npm run seed:catalog --prefix server
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The client proxies `/api` and `/socket.io` to `http://localhost:5000` in development. To run processes separately, use `npm run dev --prefix server` and `npm run dev --prefix client`.

### Create the first administrator

Never add admin registration to the client. With MongoDB configured, set these values in the server environment (do not commit them):

```env
ADMIN_NAME=Restaurant Owner
ADMIN_EMAIL=owner@example.com
ADMIN_PASSWORD=use-a-unique-password-of-14-characters-or-more
```

Then run `npm run seed:admin --prefix server`. This script is idempotent for an existing email and requires a database. Remove the temporary provisioning values after use. Sign in at `/admin/login`; the backend still checks the role on every admin endpoint.

## Integrations

- **MongoDB Atlas/local:** set `MONGODB_URI`. Atlas users should create a least-privilege database user and allow only expected network sources.
- **JWT:** generate a secret with `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`. Set `COOKIE_SECURE=true` behind HTTPS in production.
- **Razorpay:** use test-mode keys in `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`; configure a webhook secret in `RAZORPAY_WEBHOOK_SECRET`. Never put the secret key in Vite variables. Webhook endpoint is `POST /api/payments/webhook`.
- **Cloudinary:** configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` before wiring/administering image uploads.
- **SMTP:** configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `EMAIL_FROM` before enabling outbound order/reset emails.

Frontend variables belong in `client/.env`; only public IDs/config may use `VITE_` names. Backend secrets belong only in `server/.env` or the hosting provider’s secret store. `.env` files are git-ignored.

## API overview

All endpoints are JSON under `/api`. Authentication uses an HttpOnly `accessToken` cookie; in local development bearer tokens are also accepted by the API middleware.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Create a user (client role is ignored) |
| POST | `/auth/login` | Public/rate limited | Sign in |
| POST | `/auth/logout` | Public | Clear auth cookie |
| GET | `/auth/me` | User | Current account |
| POST | `/auth/forgot-password` | Public/rate limited | Generic reset response |
| POST | `/auth/reset-password` | Public | Set password with reset token |
| GET | `/products`, `/products/:id` | Public | Current-price catalog/product |
| GET | `/products/featured`, `/categories` | Public | Homepage/category data |
| POST | `/orders` | User | Recalculate catalog prices and create order |
| GET | `/orders/my-orders`, `/orders/:id` | Owner | Order history/details |
| PATCH | `/orders/:id/cancel` | Owner | Cancel eligible order |
| POST | `/payments/create-order` | Owner | Create Razorpay order for pending order |
| POST | `/payments/verify` | Owner | Verify Razorpay checkout signature |
| POST | `/payments/webhook` | Razorpay signature | Idempotent payment event reconciliation |
| GET | `/admin/dashboard`, `/admin/products` | Admin | Dashboard/product listing |
| POST/PATCH/DELETE | `/admin/products[/:id]` | Admin | Create, edit, soft-deactivate products |
| PATCH/DELETE | `/admin/products/:id/discount` | Admin | Apply/remove product discount |
| POST | `/admin/products/bulk-discount` | Admin | Validated bulk discount |
| POST | `/admin/products/bulk-discount/remove` | Admin | Remove selected discounts |
| GET | `/admin/orders`, `/admin/users`, `/admin/audit-logs` | Admin | Operations lists |
| PATCH | `/admin/users/:id/status` | Admin | Suspend/reactivate customer |

Responses use `{ message }` for safe errors and resource envelopes such as `{ products }`, `{ user }` and `{ order }`. See route handlers in `server/src/routes/` for payload details.

## Verification

```bash
npm run build
npm test --prefix server
```

The server includes a `node:test` runner. Use Razorpay test mode only for payment acceptance tests. The demo-memory mode is intentionally ephemeral and is not suitable for production.

## Production deployment checklist

1. Provision MongoDB Atlas and apply IP/network restrictions.
2. Deploy the API and set `NODE_ENV=production`, `MONGODB_URI`, a strong `JWT_ACCESS_SECRET`, exact `CLIENT_URL`, secure cookies, Razorpay webhook values and integration secrets.
3. Serve the API over HTTPS; configure the reverse proxy to preserve the raw webhook body and forward WebSocket upgrades if Socket.IO is enabled.
4. Build the frontend with `npm run build --prefix client`; host `client/dist` on a static host and set `VITE_API_BASE_URL` to the API base URL when not using same-origin proxying.
5. Provision the first admin via the server script, seed categories/products, and change all demo branding/address/menu/review content.
6. Configure logs/monitoring, backup policy, SMTP, Razorpay webhooks, CORS origins, upload limits, privacy/terms, cancellation rules and delivery areas.
7. Run a security review and automated business-flow tests before accepting real orders or payments.
