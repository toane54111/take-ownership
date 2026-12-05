"""Tests for the stock guard and decrement rules."""
import pytest
from sqlalchemy import create_engine, select

from backend.app.db import metadata
from backend.app import models  # noqa: F401 — registers tables
from backend.app.models import products_table
from backend.app.rules.stock import check_stock, decrement_stock, get_stock


@pytest.fixture
def conn():
    """In-memory SQLite connection pre-loaded with one test product."""
    eng = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False})
    metadata.create_all(eng)
    with eng.begin() as c:
        c.execute(
            products_table.insert().values(
                id="p1", name="Test Phone", category="dien-thoai",
                grade="A", battery=90, price=5_000_000, stock=5,
                image=None, description="",
            )
        )
        c.execute(
            products_table.insert().values(
                id="p2", name="Sold Out Laptop", category="laptop",
                grade="B", battery=70, price=8_000_000, stock=0,
                image=None, description="",
            )
        )
    with eng.connect() as c:
        yield c


class TestGetStock:
    def test_returns_stock_for_known_product(self, conn):
        assert get_stock("p1", conn) == 5

    def test_returns_zero_for_unknown_product(self, conn):
        assert get_stock("unknown", conn) == 0

    def test_returns_zero_for_sold_out(self, conn):
        assert get_stock("p2", conn) == 0


class TestCheckStock:
    def test_sufficient_stock(self, conn):
        assert check_stock("p1", 1, conn) is True

    def test_exact_stock(self, conn):
        assert check_stock("p1", 5, conn) is True

    def test_over_stock(self, conn):
        assert check_stock("p1", 6, conn) is False

    def test_zero_stock_product(self, conn):
        assert check_stock("p2", 1, conn) is False

    def test_qty_zero_returns_false(self, conn):
        assert check_stock("p1", 0, conn) is False

    def test_qty_negative_returns_false(self, conn):
        assert check_stock("p1", -1, conn) is False

    def test_unknown_product_returns_false(self, conn):
        assert check_stock("unknown", 1, conn) is False


class TestDecrementStock:
    def test_decrement_reduces_stock(self, conn):
        decrement_stock("p1", 2, conn)
        conn.commit()
        assert get_stock("p1", conn) == 3

    def test_decrement_to_zero(self, conn):
        decrement_stock("p1", 5, conn)
        conn.commit()
        assert get_stock("p1", conn) == 0

    def test_decrement_by_one(self, conn):
        decrement_stock("p1", 1, conn)
        conn.commit()
        assert get_stock("p1", conn) == 4
