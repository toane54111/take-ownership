from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .db import init_db, auto_seed
from .routes.products import router as products_router
from .routes.orders import router as orders_router

SEED_IMAGES_DIR = Path(__file__).parent.parent.parent / "seed" / "images"


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    auto_seed()
    yield


app = FastAPI(title="Take Ownership API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/images", StaticFiles(directory=str(SEED_IMAGES_DIR)), name="images")

app.include_router(products_router, prefix="/products", tags=["products"])
app.include_router(orders_router, prefix="/orders", tags=["orders"])


@app.get("/health")
def health():
    return {"status": "ok"}
