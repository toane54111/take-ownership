"""Product endpoints — SQLAlchemy Core, no raw SQL."""
from typing import Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, field_validator
from sqlalchemy import select, insert, update
from sqlalchemy.engine import Connection

from ..db import get_db
from ..models import products_table

router = APIRouter()

NON_BATTERY_CATEGORIES = {"phu-kien"}


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class ProductOut(BaseModel):
    id: str
    name: str
    category: str
    grade: str
    battery: Optional[int]
    price: int
    stock: int
    image: Optional[str]
    description: Optional[str]


class ProductIn(BaseModel):
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int
    image: Optional[str] = None
    description: Optional[str] = None

    @field_validator("battery")
    @classmethod
    def validate_battery(cls, v: Optional[int], info) -> Optional[int]:
        return v  # Cross-field validation done in endpoint

    @field_validator("price")
    @classmethod
    def validate_price(cls, v: int) -> int:
        if v <= 0:
            raise ValueError("price must be > 0")
        return v

    @field_validator("stock")
    @classmethod
    def validate_stock(cls, v: int) -> int:
        if v < 0:
            raise ValueError("stock must be >= 0")
        return v

    @field_validator("grade")
    @classmethod
    def validate_grade(cls, v: str) -> str:
        if v not in ("A", "B", "C", "Parts"):
            raise ValueError("grade must be A, B, C or Parts")
        return v


def _validate_battery(category: str, battery: Optional[int]) -> None:
    """Battery is required (0-100) for non-accessory categories; null for accessories."""
    if category in NON_BATTERY_CATEGORIES:
        if battery is not None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="Accessories (phu-kien) must not have a battery value",
            )
    else:
        if battery is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail=f"battery is required for category '{category}'",
            )
        if not (0 <= battery <= 100):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="battery must be between 0 and 100",
            )


def _row_to_dict(row) -> dict:
    return {
        "id": row.id,
        "name": row.name,
        "category": row.category,
        "grade": row.grade,
        "battery": row.battery,
        "price": row.price,
        "stock": row.stock,
        "image": row.image,
        "description": row.description,
    }


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@router.get("", response_model=list[ProductOut])
def list_products(
    search: Optional[str] = None,
    category: Optional[str] = None,
    grade: Optional[str] = None,
    conn: Connection = Depends(get_db),
):
    stmt = select(products_table)
    if search:
        stmt = stmt.where(products_table.c.name.ilike(f"%{search}%"))
    if category:
        stmt = stmt.where(products_table.c.category == category)
    if grade:
        stmt = stmt.where(products_table.c.grade == grade)
    rows = conn.execute(stmt).fetchall()
    return [_row_to_dict(r) for r in rows]


@router.get("/{product_id}", response_model=ProductOut)
def get_product(product_id: str, conn: Connection = Depends(get_db)):
    row = conn.execute(
        select(products_table).where(products_table.c.id == product_id)
    ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Product not found")
    return _row_to_dict(row)


@router.post("", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(payload: ProductIn, conn: Connection = Depends(get_db)):
    _validate_battery(payload.category, payload.battery)
    new_id = str(uuid.uuid4())[:8]
    conn.execute(
        products_table.insert().values(
            id=new_id,
            name=payload.name,
            category=payload.category,
            grade=payload.grade,
            battery=payload.battery,
            price=payload.price,
            stock=payload.stock,
            image=payload.image,
            description=payload.description,
        )
    )
    conn.commit()
    row = conn.execute(
        select(products_table).where(products_table.c.id == new_id)
    ).fetchone()
    return _row_to_dict(row)


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: str, conn: Connection = Depends(get_db)):
    existing = conn.execute(
        select(products_table).where(products_table.c.id == product_id)
    ).fetchone()
    if not existing:
        raise HTTPException(status_code=404, detail="Product not found")
    conn.execute(
        products_table.delete().where(products_table.c.id == product_id)
    )
    conn.commit()


@router.put("/{product_id}", response_model=ProductOut)
def update_product(
    product_id: str,
    payload: ProductIn,
    conn: Connection = Depends(get_db),
):
    existing = conn.execute(
        select(products_table).where(products_table.c.id == product_id)
    ).fetchone()
    if not existing:
        raise HTTPException(status_code=404, detail="Product not found")
    _validate_battery(payload.category, payload.battery)
    conn.execute(
        update(products_table)
        .where(products_table.c.id == product_id)
        .values(
            name=payload.name,
            category=payload.category,
            grade=payload.grade,
            battery=payload.battery,
            price=payload.price,
            stock=payload.stock,
            image=payload.image,
            description=payload.description,
        )
    )
    conn.commit()
    row = conn.execute(
        select(products_table).where(products_table.c.id == product_id)
    ).fetchone()
    return _row_to_dict(row)
