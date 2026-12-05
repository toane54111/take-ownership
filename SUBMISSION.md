# Submission — Take Ownership Web Shop

## Team

| Name | Role |
|---|---|
| Trần Quang Toản | Backend + Admin (Sub-track A) |
| Trần Văn Tưởng | Storefront + Frontend (Sub-track B) |

---

## App URLs

| Surface | URL |
|---|---|
| Storefront (Home, Product, Cart, Checkout) | http://localhost:5173 |
| Admin Products | http://localhost:5173/admin/products |
| Admin Orders & Overview | http://localhost:5173/admin/orders |
| Order Lookup | http://localhost:5173/lookup |
| Backend API (FastAPI / OpenAPI docs) | http://localhost:8000 / http://localhost:8000/docs |

---

## Commands

```bash
npm install       # Install both frontend and backend dependencies (runs uv sync)
npm run seed      # Reset the database to the 10 sample products, clear all orders
npm run dev       # Start backend (port 8000) and frontend (port 5173) together
npm test          # Run Vitest + pytest + Playwright E2E (all must pass)
```

No extra setup steps are needed. The database is created and seeded automatically on first run.

---

## Extras implemented (8 / 8)

1. **Sort by price / battery** — Sort select on the Home page (price low-to-high, high-to-low, battery high-to-low). Sorting is client-side so it composes cleanly with search and filter.

2. **Cart persists across browser refresh** — Cart state is saved to `localStorage` via `CartContext` and rehydrated on page load.

3. **Checkout phone / email validation** — Phone must be exactly 10 digits starting with `0` (e.g. `0901234567`). Email must match `name@domain.com`. Both are validated before the order is sent; inline error messages appear next to the offending field.

4. **Delete product with confirmation** — Each product row in Admin Products has a Delete button. Clicking it opens an inline confirmation dialog; the deletion only proceeds after the user confirms.

5. **Order status updates with atomic stock restoration on Cancel** — Each order row in Admin Orders has a status dropdown. Selecting a new status calls `PATCH /orders/{id}/status`. Transitioning to `Cancelled` from any non-Cancelled state atomically restores each line's quantity back to the product's stock. A second transition to `Cancelled` is a no-op (no double-restore).

6. **Customer Order Lookup by phone** (`/lookup`) — Linked as "Track order" in the header. Customers enter their phone number; the backend filters `GET /orders?phone=` and returns all matching orders with status badges and line-item lists.

7. **Admin Overview dashboard** — Top of the Admin Orders page shows three summary cards: Revenue (sum of `total` for all non-Cancelled orders, shipping included), Total orders (all statuses), and a Low-stock list (products with `stock ≤ 3`, sold-out included). Data comes from `GET /orders/overview/summary`.

8. **Custom extras** — Two enhancements shipped together:
   - **Free-shipping progress bar** in Cart: shows how many VND remain to reach the 500 000 ₫ free-shipping threshold, with a visual fill bar. Once unlocked, shows a confirmation message.
   - **Expandable order line-item details** in Admin Orders: each row has a toggle arrow (▸ / ▾) that expands an inline sub-table of products, unit prices, quantities, line totals and shipping fee.

---

## Test summary

| Suite | Tool | Count | Status |
|---|---|---|---|
| Backend unit tests | pytest | 65 | All pass |
| Frontend unit tests | Vitest | 25 | All pass |
| End-to-end (place order flow) | Playwright / Chrome | 1 | Passes |

---

## Unfinished items

None. All required features and all eight bonus extras are complete.
