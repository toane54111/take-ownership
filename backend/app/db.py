"""Database engine, metadata and helpers — SQLAlchemy Core only, no raw SQL."""
import os
from pathlib import Path

from sqlalchemy import create_engine, select, func
from sqlalchemy import MetaData

_DEFAULT_DB_PATH = Path(__file__).parent.parent.parent / "data" / "shop.db"
_DEFAULT_DB_PATH.parent.mkdir(parents=True, exist_ok=True)

# Allow env-var override so E2E tests can point at an isolated DB file.
DATABASE_URL = os.environ.get(
    "DATABASE_URL",
    f"sqlite:///{_DEFAULT_DB_PATH}",
)

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
metadata = MetaData()


def init_db() -> None:
    """Create all tables (import models first so metadata is populated)."""
    from . import models  # noqa: F401 — registers tables on metadata
    metadata.create_all(engine)


def auto_seed() -> None:
    """Seed from JSON if products table is empty. No raw SQL."""
    from .models import products_table
    with engine.connect() as conn:
        count = conn.execute(
            select(func.count()).select_from(products_table)
        ).scalar()
    if count == 0:
        seed_path = Path(__file__).parent.parent.parent / "seed" / "seed-products.json"
        _run_seed(seed_path)


def _run_seed(seed_path: Path) -> None:
    import json
    from .models import products_table
    data = json.loads(seed_path.read_text(encoding="utf-8"))
    with engine.begin() as conn:
        for p in data["products"]:
            conn.execute(
                products_table.insert().values(
                    id=p["id"],
                    name=p["name"],
                    category=p["category"],
                    grade=p["grade"],
                    battery=p.get("battery"),
                    price=p["price"],
                    stock=p["stock"],
                    image=p.get("image"),
                    description=p.get("description", ""),
                )
            )


def get_db():
    """FastAPI dependency — always reads the module-level `engine` so tests can monkeypatch it."""
    import backend.app.db as _self
    with _self.engine.connect() as conn:
        yield conn
