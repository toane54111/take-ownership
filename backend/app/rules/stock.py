"""Stock guard and decrement rules.

All database interactions use SQLAlchemy Core — no raw SQL.
"""
from sqlalchemy import select, update
from sqlalchemy.engine import Connection

from ..models import products_table


def get_stock(product_id: str, conn: Connection) -> int:
    """Return current stock for a product. Returns 0 if product not found."""
    row = conn.execute(
        select(products_table.c.stock).where(products_table.c.id == product_id)
    ).fetchone()
    return row[0] if row else 0


def check_stock(product_id: str, qty: int, conn: Connection) -> bool:
    """Return True when stock is sufficient for the requested quantity.

    Rules:
    - qty must be >= 1
    - current stock must be >= qty (stock == 0 → False)
    """
    if qty < 1:
        return False
    return get_stock(product_id, conn) >= qty


def decrement_stock(product_id: str, qty: int, conn: Connection) -> None:
    """Reduce stock by qty. Caller must have already verified stock is sufficient."""
    conn.execute(
        update(products_table)
        .where(products_table.c.id == product_id)
        .values(stock=products_table.c.stock - qty)
    )
