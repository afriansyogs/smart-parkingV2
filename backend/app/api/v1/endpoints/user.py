from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, and_, or_

from app.db.session import get_db
from app.models.parking import User, RoleEnum
from app.schemas.auth import UserResponse
from app.schemas.pagination import PaginatedUserResponse
from app.api.deps import get_current_admin, get_current_user

router = APIRouter()


@router.get(
    "/me/username",
    status_code=status.HTTP_200_OK,
    summary="Get current user's username",
    description="Returns the username of the currently authenticated user.",
    responses={
        200: {"description": "Username retrieved successfully"},
        401: {"description": "Authentication failed or token is invalid"},
    }
)
async def get_username(
    current_user: User = Depends(get_current_user)
):
    return {
        "username": current_user.username,
        "role": current_user.role.value
    }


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
    "",
    response_model=PaginatedUserResponse,
    status_code=status.HTTP_200_OK,
    summary="Get users with dynamic filtering and searching",
    description="Retrieves users with support for pagination, role filtering, and username searching. Supports combining filters and search. Requires admin privileges.",
    responses={
        200: {"description": "Users retrieved successfully"},
        401: {"description": "Authentication failed or token is invalid"},
        403: {"description": "Current user is not an admin"},
        400: {"description": "Invalid query parameters"},
    }
)
async def get_users(
    skip: int = Query(0, ge=0, description="Number of users to skip for pagination"),
    limit: int = Query(10, ge=1, le=100, description="Number of users to return per page (max 100)"),
    role: str = Query(None, description="Filter by role. Valid values: 'admin', 'staff'. Leave empty to include all roles"),
    search: str = Query(None, min_length=1, max_length=255, description="Search users by partial username or email (case-insensitive). Leave empty to include all"),
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
) -> PaginatedUserResponse:
    filters = []
    
    if role:
        valid_roles = [e.value for e in RoleEnum]
        if role not in valid_roles:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid role '{role}'. Valid roles are: {', '.join(valid_roles)}"
            )
        filters.append(User.role == RoleEnum(role))
    
    if search:
        filters.append(
            or_(
                User.username.ilike(f"%{search}%"),
                User.email.ilike(f"%{search}%")
            )
        )
    
    where_clause = and_(*filters) if filters else True
    
    count_query = select(func.count(User.id)).where(where_clause)
    count_result = await db.execute(count_query)
    total = count_result.scalar() or 0
    
    result = await db.execute(
        select(User).where(where_clause).offset(skip).limit(limit)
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


@router.delete(
    "/{user_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a staff user",
    description="Deletes a staff user account. Only admin users can delete other users.",
    responses={
        204: {"description": "User deleted successfully"},
        401: {"description": "Authentication failed or token is invalid"},
        403: {"description": "Current user is not an admin"},
        404: {"description": "User not found"},
        400: {"description": "Cannot delete admin users or own account"},
    }
)
async def delete_user(
    user_id: str,
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
) -> None:
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with ID '{user_id}' not found."
        )
    
    if user.id == current_admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete your own account."
        )
    
    if user.role == RoleEnum.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete admin users."
        )
    
    await db.delete(user)
    await db.commit()


@router.patch(
    "/{user_id}",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Update a staff user",
    description="Updates a staff user's information. Only admin users can update other users.",
    responses={
        200: {"description": "User updated successfully"},
        401: {"description": "Authentication failed or token is invalid"},
        403: {"description": "Current user is not an admin"},
        404: {"description": "User not found"},
        400: {"description": "Invalid update data or cannot update admin users"},
    }
)
async def update_user(
    user_id: str,
    username: str = Query(None, min_length=1, max_length=255, description="New username"),
    email: str = Query(None, description="New email address"),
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
    
    if user.role == RoleEnum.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot update admin users."
        )
    
    if username:
        existing = await db.execute(select(User).where(User.username == username))
        if existing.scalars().first():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Username '{username}' is already taken."
            )
        user.username = username
    
    if email:
        existing = await db.execute(select(User).where(User.email == email))
        if existing.scalars().first():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Email '{email}' is already registered."
            )
        user.email = email
    
    await db.commit()
    await db.refresh(user)
    
    return user

