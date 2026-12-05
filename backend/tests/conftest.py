"""Pytest fixtures: in-memory DB + seeded TestClient."""
import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool

import backend.app.db as db_module
from backend.app.db import metadata
from backend.app import models  # noqa: F401 — registers tables on metadata
from backend.app.models import products_table

SEED_PATH = Path(__file__).parent.parent.parent / "seed" / "seed-products.json"


@pytest.fixture(scope="function")
def test_engine():
    eng = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    metadata.create_all(eng)
    yield eng
    metadata.drop_all(eng)
    eng.dispose()


@pytest.fixture(scope="function")
def seeded_engine(test_engine):
    data = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    with test_engine.begin() as conn:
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
    yield test_engine


@pytest.fixture(scope="function")
def client(seeded_engine, monkeypatch):
    """TestClient backed by in-memory StaticPool DB."""
    from contextlib import asynccontextmanager
    from backend.app.main import app

    monkeypatch.setattr(db_module, "engine", seeded_engine)

    # Lifespan would call init_db (no-op; tables already exist) and auto_seed
    # (would re-insert; prevent duplicate-key errors by suppressing it).
    @asynccontextmanager
    async def _noop_lifespan(_app):
        yield

    old_lifespan = app.router.lifespan_context
    app.router.lifespan_context = _noop_lifespan
    try:
        with TestClient(app, raise_server_exceptions=True) as c:
            yield c
    finally:
        app.router.lifespan_context = old_lifespan
