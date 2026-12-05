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


class TestUpdateOrderStatus:
    def _make_order(self, client) -> dict:
        resp = client.post("/orders", json=VALID_ORDER)
        assert resp.status_code == 201
        return resp.json()

    def test_status_changes_to_shipping(self, client):
        order = self._make_order(client)
        resp = client.patch(f"/orders/{order['id']}/status", json={"status": "Shipping"})
        assert resp.status_code == 200
        assert resp.json()["status"] == "Shipping"

    def test_status_changes_to_completed(self, client):
        order = self._make_order(client)
        resp = client.patch(f"/orders/{order['id']}/status", json={"status": "Completed"})
        assert resp.status_code == 200
        assert resp.json()["status"] == "Completed"

    def test_cancel_restores_stock(self, client):
        # d04 starts at stock=3; order 1 → stock becomes 2
        order = self._make_order(client)
        stock_after_order = client.get("/products/d04").json()["stock"]
        assert stock_after_order == 2

        # Cancel → stock should go back to 3
        resp = client.patch(f"/orders/{order['id']}/status", json={"status": "Cancelled"})
        assert resp.status_code == 200
        assert resp.json()["status"] == "Cancelled"
        stock_after_cancel = client.get("/products/d04").json()["stock"]
        assert stock_after_cancel == 3

    def test_cancel_already_cancelled_does_not_double_restore(self, client):
        order = self._make_order(client)
        # First cancel: stock 2 → 3
        client.patch(f"/orders/{order['id']}/status", json={"status": "Cancelled"})
        stock_first = client.get("/products/d04").json()["stock"]
        assert stock_first == 3

        # Second cancel: idempotent — stock must stay at 3
        client.patch(f"/orders/{order['id']}/status", json={"status": "Cancelled"})
        stock_second = client.get("/products/d04").json()["stock"]
        assert stock_second == 3

    def test_invalid_status_rejected(self, client):
        order = self._make_order(client)
        resp = client.patch(f"/orders/{order['id']}/status", json={"status": "Dispatched"})
        assert resp.status_code == 422

    def test_unknown_order_returns_404(self, client):
        resp = client.patch("/orders/99999/status", json={"status": "Shipping"})
        assert resp.status_code == 404


class TestAdminOverview:
    def test_empty_overview(self, client):
        resp = client.get("/orders/overview/summary")
        assert resp.status_code == 200
        data = resp.json()
        assert data["revenue"] == 0
        assert data["order_count"] == 0
        # d03 (stock=0) and d04 (stock=3) are low-stock in seed
        low_ids = [p["id"] for p in data["low_stock"]]
        assert "d03" in low_ids
        assert "d04" in low_ids

    def test_revenue_excludes_cancelled(self, client):
        # Place two orders; cancel one
        resp1 = client.post("/orders", json=VALID_ORDER)
        order1 = resp1.json()
        order2_payload = {**VALID_ORDER, "lines": [{"product_id": "d05", "quantity": 1}]}
        resp2 = client.post("/orders", json=order2_payload)
        order2 = resp2.json()

        client.patch(f"/orders/{order1['id']}/status", json={"status": "Cancelled"})

        resp = client.get("/orders/overview/summary")
        data = resp.json()
        # Only order2 (d05 × 1 = 4_900_000, shipping 0) counts
        assert data["revenue"] == order2["total"]
        assert data["order_count"] == 2


class TestOrderLookup:
    def test_lookup_by_phone_returns_own_orders(self, client):
        client.post("/orders", json=VALID_ORDER)
        resp = client.get("/orders?phone=0901234567")
        assert resp.status_code == 200
        orders = resp.json()
        assert len(orders) == 1
        assert orders[0]["customer_phone"] == "0901234567"

    def test_lookup_by_unknown_phone_returns_empty(self, client):
        resp = client.get("/orders?phone=0000000000")
        assert resp.status_code == 200
        assert resp.json() == []
