from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.db.session import engine
from app.api.v1.router import api_router
from app.services.serial import start_serial_listener, stop_serial_listener
import asyncio

@asynccontextmanager
async def lifespan(app: FastAPI):
    serial_task = asyncio.create_task(start_serial_listener())
    yield
    await stop_serial_listener()
    serial_task.cancel()
    try:
        await serial_task
    except asyncio.CancelledError:
        pass
    await engine.dispose()

app = FastAPI(
    title="Smart Parking API",
    version="2.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(api_router, prefix="/api/v1")

@app.get("/health")
async def health_check():
    return {"status": "healthy"}