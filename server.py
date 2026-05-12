"""Tahiya KidoMart FastAPI server — auth + reviews + orders."""
from __future__ import annotations
import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI
from motor.motor_asyncio import AsyncIOMotorClient
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

# Local routers (imported after load_dotenv so env is ready)
from auth import router as auth_router  # noqa: E402
from reviews import router as reviews_router  # noqa: E402
from orders import router as orders_router  # noqa: E402
from products import router as products_router, seed_products_if_empty  # noqa: E402


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("tkm")


@asynccontextmanager
async def lifespan(app: FastAPI):
    mongo_url = os.environ["MONGO_URL"]
    client = AsyncIOMotorClient(mongo_url)
    app.state.mongo_client = client
    app.state.db = client[os.environ["DB_NAME"]]
    # Indexes
    await app.state.db.users.create_index("email", unique=True)
    await app.state.db.users.create_index("user_id", unique=True)
    await app.state.db.user_sessions.create_index("session_token", unique=True)
    await app.state.db.user_sessions.create_index("expires_at")
    await app.state.db.reviews.create_index("created_at")
    await app.state.db.orders.create_index("order_id", unique=True)
    await app.state.db.orders.create_index("user_id")
    await app.state.db.products.create_index("product_id", unique=True)
    await seed_products_if_empty(app.state.db)
    logger.info("Tahiya KidoMart API started. CallMeBot enabled=%s", os.environ.get("CALLMEBOT_ENABLED"))
    try:
        yield
    finally:
        client.close()


app = FastAPI(title="Tahiya KidoMart API", lifespan=lifespan)

api_router = APIRouter(prefix="/api")


@api_router.get("/")
async def root():
    return {"name": "Tahiya KidoMart", "status": "ok"}


@api_router.get("/health")
async def health():
    return {
        "status": "healthy",
        "callmebot_enabled": os.environ.get("CALLMEBOT_ENABLED", "false") == "true"
        and bool(os.environ.get("CALLMEBOT_APIKEY")),
    }


api_router.include_router(auth_router)
api_router.include_router(reviews_router)
api_router.include_router(orders_router)
api_router.include_router(products_router)
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)
