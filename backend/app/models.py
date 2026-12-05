"""SQLAlchemy Core table definitions — no ORM, no raw SQL."""
from sqlalchemy import (
    Table, Column,
    String, Integer, Text, CheckConstraint,
    ForeignKey, DateTime, func,
)
from .db import metadata

# ---------------------------------------------------------------------------
# Products
# ---------------------------------------------------------------------------
products_table = Table(
    "products",
    metadata,
    Column("id", String(16), primary_key=True),
    Column("name", String(255), nullable=False),
    # category slug: laptop | dien-thoai | may-tinh-bang | phu-kien
    Column("category", String(50), nullable=False),
    # grade code: A | B | C | Parts
    Column("grade", String(10), nullable=False),
    # battery: 0-100 for laptop/phone/tablet; NULL for accessories
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),   # VND integer
    Column("stock", Integer, nullable=False, server_default="0"),
    Column("image", String(255), nullable=True),
    Column("description", Text, nullable=True),
    CheckConstraint("battery IS NULL OR (battery >= 0 AND battery <= 100)", name="ck_battery_range"),
    CheckConstraint("price > 0", name="ck_price_positive"),
    CheckConstraint("stock >= 0", name="ck_stock_non_negative"),
)

# ---------------------------------------------------------------------------
# Orders
# ---------------------------------------------------------------------------
orders_table = Table(
    "orders",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_code", String(32), nullable=False, unique=True),
    Column("customer_name", String(255), nullable=False),
    Column("customer_phone", String(20), nullable=False),
    Column("customer_email", String(255), nullable=False),
    Column("customer_address", Text, nullable=False),
    Column("shipping_fee", Integer, nullable=False),   # VND integer
    Column("total", Integer, nullable=False),           # VND integer
    Column("status", String(20), nullable=False, server_default="'New'"),
    Column("created_at", DateTime, server_default=func.now()),
    CheckConstraint("status IN ('New','Shipping','Completed','Cancelled')", name="ck_order_status"),
)

# ---------------------------------------------------------------------------
# Order lines
# ---------------------------------------------------------------------------
order_lines_table = Table(
    "order_lines",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False),
    Column("product_id", String(16), nullable=False),
    Column("product_name", String(255), nullable=False),
    Column("unit_price", Integer, nullable=False),
    Column("quantity", Integer, nullable=False),
    CheckConstraint("quantity > 0", name="ck_line_qty_positive"),
)
