# Ember & Oak API notes

Base URL in development: `http://localhost:5000/api` (Vite proxies `/api`). JSON payloads are validated server-side. Browser auth uses an HttpOnly `accessToken` cookie; do not attempt to set a role in any customer request.

## Authentication

### `POST /auth/register`
```json
{ "name": "Aarav Mehta", "email": "aarav@example.com", "password": "minimum-eight-characters", "phone": "+91...", "role": "admin" }
```
The `role` property above is deliberately ignored. The server always creates a `user`.

### `POST /auth/login`
`{ "email": "...", "password": "..." }` → `{ "user": { "_id", "name", "email", "role" } }` and sets an HttpOnly cookie.

### `POST /auth/forgot-password`, `POST /auth/reset-password`
Forgot body: `{ "email": "..." }`. Reset body: `{ "token": "one-time-token", "password": "new-password" }`. The response does not reveal whether an email address is registered. SMTP must be configured for link delivery.

### `GET /auth/me`, `POST /auth/logout`
Returns current account or clears the cookie.

## Catalog

- `GET /products?q=smash&category=Burgers&available=true&limit=40`
- `GET /products/featured`
- `GET /products/:slugOrId`
- `GET /categories`
- `GET /products/:slugOrId/reviews`

Product response exposes a server-derived `price`, original price, discount percentage, availability, rating fields, dietary type and image URL. Price is recomputed from the active discount window.

## Orders and payments

### `POST /orders` (authenticated customer)
```json
{
  "items": [{ "productId": "product-id", "quantity": 2 }],
  "paymentMethod": "cod",
  "address": { "line1": "17 Example Road", "city": "Kanpur", "state": "Uttar Pradesh", "pincode": "208001", "instructions": "Call on arrival" }
}
```
The API reloads products, rechecks availability and stock, and calculates item prices and delivery on the server. It never accepts a client subtotal/total. COD orders remain `paymentStatus: Pending` until separately reconciled.

- `GET /orders/my-orders`
- `GET /orders/:id` (owner-only)
- `PATCH /orders/:id/cancel` with `{ "reason": "..." }` (eligible states only)
- `POST /payments/create-order` with `{ "orderId": "..." }`
- `POST /payments/verify` with Razorpay checkout response fields plus `orderId`
- `POST /payments/webhook` is verified against the configured HMAC secret and raw request body; event IDs are recorded to avoid duplicate reconciliation.

## Reviews

- `POST /products/:id/reviews` (authenticated; requires a delivered order containing the product), body `{ "rating": 1, "comment": "..." }`
- `PATCH /reviews/:id` and `DELETE /reviews/:id` are owner-only.
- Public reads return only reviews marked visible.

## Administrator endpoints

All routes under `/admin` require a valid session whose database role is `admin`.

- `GET /admin/dashboard`
- `GET /admin/products`
- `POST /admin/products`
- `PATCH /admin/products/:id`
- `DELETE /admin/products/:id` (soft-deactivates)
- `PATCH /admin/products/:id/discount` body `{ "type": "percentage", "value": 15, "startsAt": "ISO date", "endsAt": "ISO date" }`
- `DELETE /admin/products/:id/discount`
- `POST /admin/products/bulk-discount` body `{ "productIds": ["..."], "discountType": "percentage", "discountValue": 15, "startsAt": "...", "endsAt": "..." }`
- `POST /admin/products/bulk-discount/remove` body `{ "productIds": ["..."] }`
- `POST /admin/uploads/images` multipart field `image` (JPG/PNG/WebP, max 8 MB, Cloudinary configured)
- `GET /admin/orders`, `PATCH /admin/orders/:id/status` (validated transitions)
- `GET /admin/users`, `PATCH /admin/users/:id/status`
- `GET /admin/reviews`, `PATCH /admin/reviews/:id/moderation` with `{ "status": "hidden" | "visible" | "removed" }`
- `GET /admin/audit-logs`

All monetary values are INR rupees, not paise, except the Razorpay provider payload which uses paise as required by Razorpay.
