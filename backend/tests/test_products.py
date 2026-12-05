"""Product endpoint tests via TestClient."""


class TestListProducts:
    def test_returns_all_ten_seed_products(self, client):
        resp = client.get("/products")
        assert resp.status_code == 200
        assert len(resp.json()) == 10

    def test_search_by_name_case_insensitive(self, client):
        resp = client.get("/products?search=macbook")
        data = resp.json()
        assert resp.status_code == 200
        assert len(data) == 1
        assert data[0]["id"] == "d01"

    def test_search_no_match_returns_empty(self, client):
        resp = client.get("/products?search=zzznomatch")
        assert resp.status_code == 200
        assert resp.json() == []

    def test_filter_by_category(self, client):
        resp = client.get("/products?category=laptop")
        data = resp.json()
        assert resp.status_code == 200
        assert all(p["category"] == "laptop" for p in data)
        assert len(data) == 3  # d01, d02, d03

    def test_filter_by_grade(self, client):
        resp = client.get("/products?grade=A")
        data = resp.json()
        assert resp.status_code == 200
        assert all(p["grade"] == "A" for p in data)

    def test_combined_filters(self, client):
        resp = client.get("/products?category=dien-thoai&grade=B")
        data = resp.json()
        assert resp.status_code == 200
        assert len(data) == 1
        assert data[0]["id"] == "d05"


class TestGetProduct:
    def test_known_product(self, client):
        resp = client.get("/products/d01")
        assert resp.status_code == 200
        data = resp.json()
        assert data["name"] == "MacBook Air M1"
        assert data["battery"] == 92

    def test_unknown_product_returns_404(self, client):
        resp = client.get("/products/NOPE")
        assert resp.status_code == 404

    def test_accessory_has_null_battery(self, client):
        resp = client.get("/products/d09")
        assert resp.status_code == 200
        assert resp.json()["battery"] is None


class TestCreateProduct:
    def test_create_laptop_with_battery(self, client):
        resp = client.post("/products", json={
            "name": "New Laptop",
            "category": "laptop",
            "grade": "B",
            "battery": 80,
            "price": 5_000_000,
            "stock": 2,
        })
        assert resp.status_code == 201
        data = resp.json()
        assert data["name"] == "New Laptop"
        assert data["battery"] == 80

    def test_create_accessory_null_battery(self, client):
        resp = client.post("/products", json={
            "name": "USB Hub",
            "category": "phu-kien",
            "grade": "A",
            "battery": None,
            "price": 350_000,
            "stock": 10,
        })
        assert resp.status_code == 201
        assert resp.json()["battery"] is None

    def test_laptop_missing_battery_rejected(self, client):
        resp = client.post("/products", json={
            "name": "Bad Laptop",
            "category": "laptop",
            "grade": "A",
            "battery": None,
            "price": 5_000_000,
            "stock": 1,
        })
        assert resp.status_code == 422

    def test_accessory_with_battery_rejected(self, client):
        resp = client.post("/products", json={
            "name": "Bad Accessory",
            "category": "phu-kien",
            "grade": "A",
            "battery": 50,
            "price": 100_000,
            "stock": 5,
        })
        assert resp.status_code == 422

    def test_battery_out_of_range_rejected(self, client):
        resp = client.post("/products", json={
            "name": "Phone",
            "category": "dien-thoai",
            "grade": "A",
            "battery": 101,
            "price": 5_000_000,
            "stock": 1,
        })
        assert resp.status_code == 422

    def test_invalid_grade_rejected(self, client):
        resp = client.post("/products", json={
            "name": "Phone",
            "category": "dien-thoai",
            "grade": "Z",
            "battery": 80,
            "price": 5_000_000,
            "stock": 1,
        })
        assert resp.status_code == 422


class TestUpdateProduct:
    def test_update_price(self, client):
        resp = client.put("/products/d01", json={
            "name": "MacBook Air M1",
            "category": "laptop",
            "grade": "A",
            "battery": 92,
            "price": 15_000_000,
            "stock": 4,
        })
        assert resp.status_code == 200
        assert resp.json()["price"] == 15_000_000

    def test_update_nonexistent_returns_404(self, client):
        resp = client.put("/products/NOPE", json={
            "name": "X",
            "category": "laptop",
            "grade": "A",
            "battery": 80,
            "price": 1_000_000,
            "stock": 1,
        })
        assert resp.status_code == 404
