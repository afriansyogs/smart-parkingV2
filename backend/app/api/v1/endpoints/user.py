from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func

from app.db.session import get_db
from app.models.parking import User, RoleEnum
from app.schemas.auth import UserResponse
from app.schemas.pagination import PaginatedUserResponse
from app.api.deps import get_current_admin

router = APIRouter()


@router.get(
    "/{user_id}",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Get user by ID",
    description="Retrieves a specific user by their ID. Requires admin privileges to execute.",
    responses={
        200: {"description": "User found and returned successfully"},
        401: {"description": "Authentication failed or token is invalid"},
        403: {"description": "Current user is not an admin"},
        404: {"description": "User with specified ID not found"},
    }
)
async def get_user(
    user_id: str,
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
) -> User:
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with ID '{user_id}' not found."
        )
    
    return user


@router.get(
    "/search/by-username",
    response_model=PaginatedUserResponse,
    status_code=status.HTTP_200_OK,
    summary="Search users by username",
    description="Searches for users by partial username match (case-insensitive) with pagination support. Requires admin privileges to execute.",
    responses={
        200: {"description": "Search completed, returns paginated list of matching users (may be empty)"},
        401: {"description": "Authentication failed or token is invalid"},
        403: {"description": "Current user is not an admin"},
        400: {"description": "Invalid search query parameters"},
    }
)
async def search_user_by_username(
    username: str = Query(
        ...,
        min_length=1,
        max_length=255,
        description="Partial or complete username to search for (case-insensitive)"
    ),
    skip: int = Query(0, ge=0, description="Number of users to skip"),
    limit: int = Query(10, ge=1, le=100, description="Number of users to return (max 100)"),
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
) -> PaginatedUserResponse:
    count_query = select(func.count(User.id)).where(
        User.username.ilike(f"%{username}%")
    )
    count_result = await db.execute(count_query)
    total = count_result.scalar() or 0
    
    result = await db.execute(
        select(User).where(
            User.username.ilike(f"%{username}%")
        ).offset(skip).limit(limit)
    )
    users = result.scalars().all()
    
    page = (skip // limit) + 1 if limit > 0 else 1
    pages = (total + limit - 1) // limit if limit > 0 else 1
    
    return PaginatedUserResponse(
        items=users,
        total=total,
        skip=skip,
        limit=limit,
        page=page,
        pages=pages
    )


@router.get(
    "/filter/by-role",
    response_model=PaginatedUserResponse,
    status_code=status.HTTP_200_OK,
    summary="Filter users by role",
    description="Retrieves users filtered by their role (admin or staff) with pagination support. Requires admin privileges to execute.",
    responses={
        200: {"description": "Filter completed, returns paginated list of users with specified role"},
        401: {"description": "Authentication failed or token is invalid"},
        403: {"description": "Current user is not an admin"},
        400: {"description": "Invalid role parameter"},
    }
)
async def filter_user_by_role(
    role: str = Query(
        ...,
        description="User role to filter by. Valid values: 'admin', 'staff'"
    ),
    skip: int = Query(0, ge=0, description="Number of users to skip"),
    limit: int = Query(10, ge=1, le=100, description="Number of users to return (max 100)"),
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
) -> PaginatedUserResponse:
    valid_roles = [e.value for e in RoleEnum]
    
    if role not in valid_roles:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid role '{role}'. Valid roles are: {', '.join(valid_roles)}"
        )
    
    role_enum = RoleEnum(role)
    
    count_query = select(func.count(User.id)).where(User.role == role_enum)
    count_result = await db.execute(count_query)
    total = count_result.scalar() or 0
    
    result = await db.execute(
        select(User).where(User.role == role_enum).offset(skip).limit(limit)
    )
    users = result.scalars().all()
    
    page = (skip // limit) + 1 if limit > 0 else 1
    pages = (total + limit - 1) // limit if limit > 0 else 1
    
    return PaginatedUserResponse(
        items=users,
        total=total,
        skip=skip,
        limit=limit,
        page=page,
        pages=pages
    )


@router.get(
    "",
    response_model=PaginatedUserResponse,
    status_code=status.HTTP_200_OK,
    summary="Get all users",
    description="Retrieves a paginated list of all users in the system. Requires admin privileges to execute.",
    responses={
        200: {"description": "All users retrieved successfully"},
        401: {"description": "Authentication failed or token is invalid"},
        403: {"description": "Current user is not an admin"},
    }
)
async def get_all_users(
    skip: int = Query(0, ge=0, description="Number of users to skip"),
    limit: int = Query(10, ge=1, le=100, description="Number of users to return (max 100)"),
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
) -> PaginatedUserResponse:
    count_query = select(func.count(User.id))
    count_result = await db.execute(count_query)
    total = count_result.scalar() or 0
    
    result = await db.execute(
        select(User).offset(skip).limit(limit)
    )
    users = result.scalars().all()
    
    page = (skip // limit) + 1 if limit > 0 else 1
    pages = (total + limit - 1) // limit if limit > 0 else 1
    
    return PaginatedUserResponse(
        items=users,
        total=total,
        skip=skip,
        limit=limit,
        page=page,
        pages=pages
    )
