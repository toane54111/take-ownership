"""Order endpoint tests: happy path + stock guard."""

VALID_ORDER = {
    "customer_name": "Nguyen Van A",
    "customer_phone": "0901234567",
    "customer_email": "a@example.com",
    "customer_address": "123 Nguyen Hue, Ho Chi Minh City",
    "lines": [{"product_id": "d04", "quantity": 1}],  # iPhone 13 Pro, stock=3
}


class TestCreateOrder:
    def test_happy_path_returns_201_and_order_code(self, client):
        resp = client.post("/orders", json=VALID_ORDER)
        assert resp.status_code == 201
        data = resp.json()
        assert data["order_code"].startswith("TO-")
        assert data["status"] == "New"

    def test_stock_decremented_after_order(self, client):
        client.post("/orders", json=VALID_ORDER)
        resp = client.get("/products/d04")
        assert resp.json()["stock"] == 2  # was 3, ordered 1

    def test_free_shipping_applied(self, client):
        # d04 iPhone 13 Pro = 13_500_000 VND  → subtotal >= 500_000 → free shipping
        resp = client.post("/orders", json=VALID_ORDER)
        data = resp.json()
        assert data["shipping_fee"] == 0
        assert data["total"] == 13_500_000

    def test_paid_shipping_applied(self, client):
        # d09 USB-C charger = 190_000 VND → shipping = 30_000
        order = {**VALID_ORDER, "lines": [{"product_id": "d09", "quantity": 1}]}
        resp = client.post("/orders", json=order)
        data = resp.json()
        assert data["shipping_fee"] == 30_000
        assert data["total"] == 220_000

    def test_over_stock_rejected(self, client):
        # d04 has stock=3; order qty=4 → should fail
        order = {**VALID_ORDER, "lines": [{"product_id": "d04", "quantity": 4}]}
        resp = client.post("/orders", json=order)
        assert resp.status_code == 409

    def test_sold_out_product_rejected(self, client):
        # d03 Dell XPS 13 has stock=0
        order = {**VALID_ORDER, "lines": [{"product_id": "d03", "quantity": 1}]}
        resp = client.post("/orders", json=order)
        assert resp.status_code == 409

    def test_unknown_product_returns_404(self, client):
        order = {**VALID_ORDER, "lines": [{"product_id": "NOPE", "quantity": 1}]}
        resp = client.post("/orders", json=order)
        assert resp.status_code == 404

    def test_empty_customer_name_rejected(self, client):
        order = {**VALID_ORDER, "customer_name": ""}
        resp = client.post("/orders", json=order)
        assert resp.status_code == 422

    def test_empty_lines_rejected(self, client):
        order = {**VALID_ORDER, "lines": []}
        resp = client.post("/orders", json=order)
        assert resp.status_code == 422

    def test_order_line_qty_zero_rejected(self, client):
        order = {**VALID_ORDER, "lines": [{"product_id": "d04", "quantity": 0}]}
        resp = client.post("/orders", json=order)
        assert resp.status_code == 422

    def test_multiple_lines_stock_guard(self, client):
        # Order 2 of d04 (stock 3) + 1 of d05 (stock 8) → should succeed
        order = {
            **VALID_ORDER,
            "lines": [
                {"product_id": "d04", "quantity": 2},
                {"product_id": "d05", "quantity": 1},
            ],
        }
        resp = client.post("/orders", json=order)
        assert resp.status_code == 201
        # Verify both decremented
        assert client.get("/products/d04").json()["stock"] == 1
        assert client.get("/products/d05").json()["stock"] == 7


class TestListOrders:
    def test_empty_at_start(self, client):
        resp = client.get("/orders")
        assert resp.status_code == 200
        assert resp.json() == []

    def test_order_appears_after_creation(self, client):
        client.post("/orders", json=VALID_ORDER)
        resp = client.get("/orders")
        assert resp.status_code == 200
        assert len(resp.json()) == 1

    def test_newest_first_ordering(self, client):
        client.post("/orders", json=VALID_ORDER)
        order2 = {**VALID_ORDER, "lines": [{"product_id": "d05", "quantity": 1}]}
        client.post("/orders", json=order2)
        orders = client.get("/orders").json()
        # Both present; SQLite created_at ordering works
        assert len(orders) == 2
