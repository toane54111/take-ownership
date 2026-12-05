# Implementation Plan — take-ownership-unit

**This is the single source of truth for the Implementation stage.**
Both sub-tracks must follow their steps in order. Each step is ticked [x] immediately after it finishes.

---

## Unit Context

| Field | Value |
|---|---|
| Unit name | take-ownership-unit |
| Project type | Greenfield |
| Workspace root | d:\Toane\Antigravity\take-ownership |
| Application code root | workspace root (NEVER agentworks-docs/) |
| Stack | FastAPI + SQLAlchemy + SQLite / React + Vite + TypeScript |
| Test tools | pytest, Vitest, Playwright |

### Delivers
All requirements from `agentworks-docs/define/requirements/requirements.md`:
FR-01 (catalogue) · FR-02 (product detail) · FR-03 (cart) · FR-04 (checkout) · FR-05 (admin products) · FR-06 (admin orders) · FR-07 (seed & persistence)

### Interfaces / contracts
- Backend base URL: `http://localhost:8000`
- Frontend dev URL: `http://localhost:5173`
- Backend serves `seed/images/` at `/images/{filename}`

---

## Sub-track A — Backend + Admin (Member 1)

**Owns:** `backend/`, `seed.py`, `pyproject.toml`, `uv.lock`

- [ ] **A-01** Create `pyproject.toml` and `uv.lock` at repo root; add FastAPI, uvicorn, SQLAlchemy, aiosqlite (or pysqlite), pytest, httpx.
- [ ] **A-02** Create `backend/app/main.py` — FastAPI app factory, CORS for `localhost:5173`, mount `/images` static route to `seed/images/`.
- [ ] **A-03** Create `backend/app/db.py` — SQLAlchemy Core engine + metadata; `get_db()` dependency; `init_db()` creates tables.
- [ ] **A-04** Create `backend/app/models.py` — Table definitions: `products`, `orders`, `order_lines`.
- [ ] **A-05** Create `seed.py` — reads `seed/seed-products.json`; drops and recreates tables; inserts categories, grades, products. Called by `npm run seed`.
- [ ] **A-06** Call `init_db()` + auto-seed on app startup when DB is empty (lifespan event).
- [ ] **A-07** Create `backend/app/rules/shipping.py` — `calculate_shipping(subtotal: int) -> int`; free ≥ 500 000, else 30 000.
- [ ] **A-08** Create `backend/app/rules/stock.py` — `check_stock(product_id, qty, conn) -> bool`; `decrement_stock(product_id, qty, conn)`.
- [ ] **A-09** Create `backend/tests/test_shipping.py` — pytest tests for shipping rule (boundary values: 499 999, 500 000, 1 000 000).
- [ ] **A-10** Create `backend/tests/test_stock.py` — pytest tests for stock guard (exact stock, over stock, zero stock).
- [ ] **A-11** Create `backend/app/routes/products.py` — endpoints:
  - `GET /products` — list with optional `?search=`, `?category=`, `?grade=`
  - `GET /products/{id}`
  - `POST /products` (admin)
  - `PUT /products/{id}` (admin)
- [ ] **A-12** Create `backend/app/routes/orders.py` — endpoints:
  - `POST /orders` — validate stock, decrement stock, create order + lines, return order code
  - `GET /orders` — newest first (admin)
- [ ] **A-13** Register routers in `main.py`; add `GET /health` ping endpoint.
- [ ] **A-14** Create `backend/tests/conftest.py` — in-memory SQLite test DB fixture; `TestClient` fixture.
- [ ] **A-15** Create `backend/tests/test_products.py` — basic CRUD tests via `TestClient`.
- [ ] **A-16** Create `backend/tests/test_orders.py` — place order happy path + stock guard rejection.

---

## Sub-track B — Storefront (Member 2)

**Owns:** `frontend/`, root `package.json`, `e2e/`

- [x] **B-01** Create root `package.json` with scripts: `dev` (concurrently backend + frontend), `seed` (uv run seed.py), `test` (vitest + pytest + playwright); declare `frontend` as npm workspace; add `postinstall` running `uv sync`.
- [x] **B-02** Scaffold `frontend/` with Vite + React + TypeScript template (`npm create vite`); update `frontend/package.json` with Vitest, React Testing Library, React Router DOM, Axios (or fetch wrapper).
- [x] **B-03** Set up Google Fonts in `frontend/index.html` (Instrument Sans 400/600, Instrument Serif 400i, JetBrains Mono 400). Create `frontend/src/index.css` with CSS custom properties from `docs/BRAND.md` (colors, surfaces, font families).
- [x] **B-04** Create `frontend/src/components/MoneyDisplay.tsx` — formats integer VND as `190.000 ₫`; Vitest test.
- [x] **B-05** Create `frontend/src/components/GradeBadge.tsx` — badge with per-grade colour (A=Sea Green, B=Marigold, C=Coral, Parts=Raspberry); Vitest test.
- [x] **B-06** Create `frontend/src/components/BatteryBar.tsx` — visual bar 0–100% + numeric label; Vitest test.
- [x] **B-07** Create `frontend/src/components/Header.tsx` — logo + nav links + cart count badge (reads from CartContext).
- [x] **B-08** Create `frontend/src/api.ts` — typed fetch wrappers: `getProducts(filters)`, `getProduct(id)`, `createOrder(payload)`, `getOrders()`, `createProduct(data)`, `updateProduct(id, data)`.
- [x] **B-09** Create `frontend/src/context/CartContext.tsx` — cart state (lines: `{product, qty}`), `addToCart`, `updateQty`, `removeItem`, derived `itemCount`, `subtotal`; optionally persist to `localStorage`.
- [x] **B-10** Create `frontend/src/pages/Home.tsx` — product grid; search input (`data-testid="home-search"`), category select (`data-testid="home-category-filter"`), grade select (`data-testid="home-grade-filter"`); sold-out badge; calls `getProducts`.
- [x] **B-11** Create `frontend/src/pages/Product.tsx` — detail view; qty picker (`data-testid="product-qty-input"`); Add to Cart button (`data-testid="product-add-to-cart"`) disabled when stock = 0 or qty > stock.
- [x] **B-12** Create `frontend/src/pages/Cart.tsx` — line items, qty change, remove; subtotal + shipping + total display.
- [x] **B-13** Create `frontend/src/pages/Checkout.tsx` — form (name, phone, email, address); inline validation; submit calls `createOrder`; `data-testid` on every field and the submit button.
- [x] **B-14** Create `frontend/src/pages/Confirmation.tsx` — shows order code and total.
- [x] **B-15** Create `frontend/src/pages/AdminProducts.tsx` — product table; Add / Edit modal form; calls `createProduct` / `updateProduct`.
- [x] **B-16** Create `frontend/src/pages/AdminOrders.tsx` — orders table, newest first; calls `getOrders`.
- [x] **B-17** Create `frontend/src/main.tsx` — React root with `<BrowserRouter>`, `<CartProvider>`, routes:
  - `/` → Home
  - `/products/:id` → Product
  - `/cart` → Cart
  - `/checkout` → Checkout
  - `/confirmation` → Confirmation
  - `/admin/products` → AdminProducts
  - `/admin/orders` → AdminOrders
- [x] **B-18** Create `e2e/playwright.config.ts` — `channel: 'chrome'`, `baseURL: 'http://localhost:5173'`; starts dev server via `webServer`.
- [x] **B-19** Create `e2e/order.spec.ts` — Playwright test: open home → click product → add to cart → checkout → confirm order code shown; assert stock decremented via `GET /products/{id}`.
- [x] **B-20** Create `frontend/tests/cart.test.ts` — Vitest tests for cart context: add, update qty, remove, subtotal calc.

---

## Integration Checklist (both members)

- [ ] **INT-01** Member 2 switches `api.ts` base URL from stub to `http://localhost:8000`; smoke-test `GET /products`.
- [ ] **INT-02** Images load: `<img src="http://localhost:8000/images/macbook-air-m1.jpg">` returns 200.
- [ ] **INT-03** Full buy flow: add iPhone 13 Pro to cart → checkout → confirm order code → `GET /products/d04` stock is `2`.
- [ ] **INT-04** Admin: add new product → appears on Home page within 2 seconds.
- [ ] **INT-05** `npm run seed` resets DB → Home page shows 10 original devices.

---

## Step count
- Sub-track A: 16 steps (A-01 … A-16)
- Sub-track B: 20 steps (B-01 … B-20)
- Integration: 5 checks (INT-01 … INT-05)
- **Total: 41 steps**
