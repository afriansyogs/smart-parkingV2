from fastapi import APIRouter
from app.api.v1.endpoints import auth, user, parking, statistics, analytic, ws

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(analytic.router, prefix="/analytics", tags=["analytics"])
api_router.include_router(ws.router, prefix="/ws", tags=["websocket"])
api_router.include_router(user.router, prefix="/users", tags=["users"])
api_router.include_router(parking.router, prefix="/parking", tags=["parking"])
api_router.include_router(statistics.router, prefix="/statistics", tags=["statistics"])
