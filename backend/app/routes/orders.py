"""Order endpoints — SQLAlchemy Core, no raw SQL."""
import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, field_validator
from sqlalchemy import select, func, update
from sqlalchemy.engine import Connection

from ..db import get_db
from ..models import orders_table, order_lines_table, products_table
from ..rules.shipping import calculate_shipping
from ..rules.stock import check_stock, decrement_stock, get_stock

router = APIRouter()


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class OrderLineIn(BaseModel):
    product_id: str
    quantity: int

    @field_validator("quantity")
    @classmethod
    def qty_positive(cls, v: int) -> int:
        if v < 1:
            raise ValueError("quantity must be >= 1")
        return v


class OrderIn(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    lines: list[OrderLineIn]

    @field_validator("customer_name", "customer_phone", "customer_email", "customer_address")
    @classmethod
    def not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("field must not be empty")
        return v.strip()

    @field_validator("lines")
    @classmethod
    def lines_not_empty(cls, v: list) -> list:
        if not v:
            raise ValueError("order must have at least one line")
        return v


class OrderLineOut(BaseModel):
    product_id: str
    product_name: str
    unit_price: int
    quantity: int


class OrderOut(BaseModel):
    id: int
    order_code: str
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    shipping_fee: int
    total: int
    status: str
    created_at: Optional[str]
    lines: list[OrderLineOut] = []


class StatusIn(BaseModel):
    status: str

    @field_validator("status")
    @classmethod
    def valid_status(cls, v: str) -> str:
        if v not in ("New", "Shipping", "Completed", "Cancelled"):
            raise ValueError("status must be New, Shipping, Completed or Cancelled")
        return v


class AdminOverviewOut(BaseModel):
    revenue: int
    order_count: int
    low_stock: list[dict]


# ---------------------------------------------------------------------------
# Endpoints — specific paths BEFORE parameterised paths
# ---------------------------------------------------------------------------

@router.get("/overview/summary", response_model=AdminOverviewOut)
def admin_overview(conn: Connection = Depends(get_db)):
    """Revenue, order count, and low-stock list (stock <= 3)."""
    from ..models import products_table as pt

    revenue_row = conn.execute(
        select(func.coalesce(func.sum(orders_table.c.total), 0))
        .where(orders_table.c.status != "Cancelled")
    ).fetchone()
    revenue = int(revenue_row[0]) if revenue_row else 0

    count_row = conn.execute(
        select(func.count()).select_from(orders_table)
    ).fetchone()
    order_count = int(count_row[0]) if count_row else 0

    low_rows = conn.execute(
        select(pt).where(pt.c.stock <= 3).order_by(pt.c.stock)
    ).fetchall()
    low_stock = [
        {"id": r.id, "name": r.name, "category": r.category, "stock": r.stock, "price": r.price}
        for r in low_rows
    ]

    return AdminOverviewOut(revenue=revenue, order_count=order_count, low_stock=low_stock)


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(payload: OrderIn, conn: Connection = Depends(get_db)):
    # 1. Validate stock for every line and collect unit prices
    line_data = []
    subtotal = 0
    for line in payload.lines:
        product_row = conn.execute(
            select(products_table).where(products_table.c.id == line.product_id)
        ).fetchone()
        if not product_row:
            raise HTTPException(
                status_code=404,
                detail=f"Product '{line.product_id}' not found",
            )
        if not check_stock(line.product_id, line.quantity, conn):
            current = get_stock(line.product_id, conn)
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    f"Insufficient stock for '{product_row.name}': "
                    f"requested {line.quantity}, available {current}"
                ),
            )
        line_total = product_row.price * line.quantity
        subtotal += line_total
        line_data.append({
            "product_id": line.product_id,
            "product_name": product_row.name,
            "unit_price": product_row.price,
            "quantity": line.quantity,
        })

    shipping_fee = calculate_shipping(subtotal)
    total = subtotal + shipping_fee
    order_code = "TO-" + uuid.uuid4().hex[:8].upper()

    # 2. Write order + lines + decrement stock atomically
    result = conn.execute(
        orders_table.insert().values(
            order_code=order_code,
            customer_name=payload.customer_name,
            customer_phone=payload.customer_phone,
            customer_email=payload.customer_email,
            customer_address=payload.customer_address,
            shipping_fee=shipping_fee,
            total=total,
            status="New",
        )
    )
    order_id = result.inserted_primary_key[0]

    for ld in line_data:
        conn.execute(
            order_lines_table.insert().values(order_id=order_id, **ld)
        )

    for line in payload.lines:
        decrement_stock(line.product_id, line.quantity, conn)

    conn.commit()

    # 3. Fetch and return
    order_row = conn.execute(
        select(orders_table).where(orders_table.c.id == order_id)
    ).fetchone()
    lines_rows = conn.execute(
        select(order_lines_table).where(order_lines_table.c.order_id == order_id)
    ).fetchall()

    return _build_order_out(order_row, lines_rows)


@router.get("", response_model=list[OrderOut])
def list_orders(phone: Optional[str] = None, conn: Connection = Depends(get_db)):
    order_rows = conn.execute(
        select(orders_table).order_by(orders_table.c.created_at.desc())
    ).fetchall()
    if phone:
        order_rows = [o for o in order_rows if o.customer_phone == phone]
    result = []
    for order_row in order_rows:
        lines_rows = conn.execute(
            select(order_lines_table).where(
                order_lines_table.c.order_id == order_row.id
            )
        ).fetchall()
        result.append(_build_order_out(order_row, lines_rows))
    return result


@router.patch("/{order_id}/status", response_model=OrderOut)
def update_order_status(order_id: int, payload: StatusIn, conn: Connection = Depends(get_db)):
    order_row = conn.execute(
        select(orders_table).where(orders_table.c.id == order_id)
    ).fetchone()
    if not order_row:
        raise HTTPException(status_code=404, detail="Order not found")

    old_status = order_row.status
    new_status = payload.status

    # Restore stock only on transition INTO Cancelled from a non-Cancelled state
    if new_status == "Cancelled" and old_status != "Cancelled":
        lines_rows = conn.execute(
            select(order_lines_table).where(order_lines_table.c.order_id == order_id)
        ).fetchall()
        for line in lines_rows:
            conn.execute(
                update(products_table)
                .where(products_table.c.id == line.product_id)
                .values(stock=products_table.c.stock + line.quantity)
            )

    conn.execute(
        update(orders_table)
        .where(orders_table.c.id == order_id)
        .values(status=new_status)
    )
    conn.commit()

    updated_row = conn.execute(
        select(orders_table).where(orders_table.c.id == order_id)
    ).fetchone()
    lines_rows = conn.execute(
        select(order_lines_table).where(order_lines_table.c.order_id == order_id)
    ).fetchall()
    return _build_order_out(updated_row, lines_rows)


@router.get("/{order_id}", response_model=OrderOut)
def get_order(order_id: int, conn: Connection = Depends(get_db)):
    order_row = conn.execute(
        select(orders_table).where(orders_table.c.id == order_id)
    ).fetchone()
    if not order_row:
        raise HTTPException(status_code=404, detail="Order not found")
    lines_rows = conn.execute(
        select(order_lines_table).where(order_lines_table.c.order_id == order_id)
    ).fetchall()
    return _build_order_out(order_row, lines_rows)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _build_order_out(order_row, lines_rows) -> OrderOut:
    return OrderOut(
        id=order_row.id,
        order_code=order_row.order_code,
        customer_name=order_row.customer_name,
        customer_phone=order_row.customer_phone,
        customer_email=order_row.customer_email,
        customer_address=order_row.customer_address,
        shipping_fee=order_row.shipping_fee,
        total=order_row.total,
        status=order_row.status,
        created_at=str(order_row.created_at) if order_row.created_at else None,
        lines=[
            OrderLineOut(
                product_id=l.product_id,
                product_name=l.product_name,
                unit_price=l.unit_price,
                quantity=l.quantity,
            )
            for l in lines_rows
        ],
    )
