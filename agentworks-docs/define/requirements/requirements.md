# Requirements — Take Ownership Web Shop

## Intent Check

| Field | Value |
|---|---|
| Request | Build a full web shop for Take Ownership (refurbished devices) |
| Request Type | New Project (Greenfield) |
| Scope Estimate | System-wide — frontend + backend + DB + tests |
| Complexity Estimate | Moderate — standard CRUD with business rules (shipping, stock, grade) |
| Detail Level | Lean |

---

## Functional Requirements

### FR-01 — Product catalogue
- Display 10 seed products on the Home page: photo, name, price, grade badge, battery % as a number.
- Show "Sold out" label when `stock = 0`.
- Search by name (case-insensitive substring).
- Filter by category (Laptop, Phone, Tablet, Accessory) and by grade (A, B, C, Parts).

### FR-02 — Product detail
- Photo, description, price, grade (with meaning), battery bar, current stock.
- Quantity picker; Add to Cart button (disabled / capped at stock).

### FR-03 — Cart
- Cart item count (sum of all quantities) always visible in the header.
- Change line quantity, remove a line.
- Show subtotal, shipping fee, grand total.

### FR-04 — Checkout
- Form: name, phone, email, address — all required.
- Empty field → inline error, order not created.
- **Extras (if time allows):** phone must be 10 digits starting with `0`; email must match `name@domain.com`.
- On success: redirect to Confirmation page with order code and total.

### FR-05 — Admin: Products
- Table of all products (grade, battery, stock).
- Add new product and edit existing product (name, category, grade, battery, price, stock, description, photo path from `seed/images/`).
- **Extra (if time allows):** Delete with confirmation.

### FR-06 — Admin: Orders
- Table of orders, newest first (order code, customer name, total, status).
- **Extra (if time allows):** Change status; moving to Cancelled restores stock.

### FR-07 — Seed & persistence
- On first run (empty DB) load `seed/seed-products.json` automatically.
- `npm run seed` resets DB to seed data, deletes all orders.
- All changes survive restart.

---

## Business Rules

| Rule | Detail |
|---|---|
| Shipping | Free when subtotal ≥ 500 000 ₫; otherwise 30 000 ₫ |
| Total | subtotal + shipping |
| Stock guard | Cannot place order if stock = 0 or qty > stock; placing an order decrements stock |
| Battery | Integer 0–100; required for Laptop/Phone/Tablet; `null` for Accessory |
| Grade | A = Like new, B = Light wear, C = Visible wear, Parts = For parts; each has a distinct badge colour |
| Money display | Integer VND, formatted `190.000 ₫` in the frontend only |
| Order status | New → Shipping → Completed → Cancelled; starts as New |

---

## Non-Functional Requirements (Implicit / Stack-fixed)

| NFR | Value |
|---|---|
| Stack | Node 22 / TypeScript / React + Vite (frontend); Python 3.12 / uv / FastAPI (backend); SQLite + SQLAlchemy Core |
| Tests | Vitest (frontend unit), pytest (backend unit — shipping + stock), Playwright e2e (place-order flow) |
| Run command | `npm run dev` starts both sides together |
| No internet | Fonts from Google Fonts only; everything else offline |
| No sign-in | No auth required |

---

## Data Models

### Product
`id · name · category · grade · battery (nullable) · price (VND int) · stock · description · image (path)`

### Order
`id · order_code · customer_name · customer_phone · customer_email · customer_address · shipping_fee · total · status · created_at`

### Order Line
`id · order_id · product_id · product_name · unit_price · quantity`

---

## Success Criteria (from docs/requirements.md)

1. `npm install` → `npm run dev` → Home page shows 10 devices with correct photo, price, grade, battery.
2. Search + filter return correct results.
3. Full buy flow works: add to cart → checkout → confirmation → stock decremented → order in admin.
4. Shipping and total follow the rules; sold-out / over-stock blocked.
5. Add/edit product in admin; store reflects change immediately.
6. All changes survive restart; `npm run seed` restores sample data.
7. `npm test` passes (Vitest + pytest + Playwright); no browser console errors.
8. Interface matches brand (`docs/BRAND.md`): Instrument Sans, Sea Green primary, correct surfaces.

---

## Extras (Bonus — Tackle After Core Is Stable)

| Priority | Extra |
|---|---|
| High | Cart persists across browser refresh (localStorage) |
| High | Phone + email validation on checkout |
| Medium | Sort by price / battery on Home page |
| Medium | Delete product with confirmation |
| Medium | Change order status in admin (Cancelled restores stock) |
| Low | Order lookup by phone number |
| Low | Admin overview dashboard (revenue, order count, low-stock list) |
