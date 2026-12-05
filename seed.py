"""Reset the database to the seed data. Called by `npm run seed`."""
import json
from pathlib import Path

from sqlalchemy import create_engine, text

DB_PATH = Path(__file__).parent / "data" / "shop.db"
DB_PATH.parent.mkdir(parents=True, exist_ok=True)
DATABASE_URL = f"sqlite:///{DB_PATH}"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})

# Import models so metadata is populated
import sys
sys.path.insert(0, str(Path(__file__).parent))
from backend.app.db import metadata
from backend.app import models  # noqa: F401


def run():
    # Drop and recreate all tables
    metadata.drop_all(engine)
    metadata.create_all(engine)

    seed_path = Path(__file__).parent / "seed" / "seed-products.json"
    data = json.loads(seed_path.read_text(encoding="utf-8"))

    from backend.app.models import products_table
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

    print(f"Seeded {len(data['products'])} products. Orders cleared.")


if __name__ == "__main__":
    run()
