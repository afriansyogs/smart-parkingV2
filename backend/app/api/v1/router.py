from fastapi import APIRouter
from app.api.v1.endpoints import auth, user, parking, statistics

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(user.router, prefix="/users", tags=["users"])
api_router.include_router(parking.router, prefix="/parking", tags=["parking"])
api_router.include_router(statistics.router, prefix="/statistics", tags=["statistics"])
