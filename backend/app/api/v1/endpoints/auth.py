from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.core.config import settings
from app.core.security import verify_password, get_password_hash, create_access_token
from app.db.session import get_db
from app.models.parking import User, RoleEnum
from app.schemas.auth import Token, UserCreate, UserResponse
from app.api.deps import get_current_admin

router = APIRouter()

@router.post(
    "/add-staff", 
    response_model=UserResponse, 
    status_code=status.HTTP_201_CREATED, 
    summary="Create new staff user", 
    description="Creates a new staff user. Requires admin privileges to execute."
)
async def create_user(
    user_in: UserCreate,
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
) -> User:
    result = await db.execute(select(User).where(User.email == user_in.email))
    if result.scalars().first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The user with this email already exists in the system.",
        )
    
    result = await db.execute(select(User).where(User.username == user_in.username))
    if result.scalars().first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The user with this username already exists in the system.",
        )
        
    user = User(
        username=user_in.username,
        email=user_in.email,
        password=get_password_hash(user_in.password),
        role=RoleEnum.STAFF
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user

@router.post(
    "/login", 
    response_model=Token, 
    summary="Login for access token", 
    description="Authenticates a user and returns a JWT access token."
)
async def login_access_token(
    db: AsyncSession = Depends(get_db), form_data: OAuth2PasswordRequestForm = Depends()
) -> dict:
    result = await db.execute(select(User).where(User.username == form_data.username))
    user = result.scalars().first()
    if not user:
        result = await db.execute(select(User).where(User.email == form_data.username))
        user = result.scalars().first()
        
    if not user or not verify_password(form_data.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, 
            detail="Incorrect username/email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return {
        "access_token": create_access_token(
            subject=user.id, expires_delta=access_token_expires
        ),
        "token_type": "bearer",
    }
