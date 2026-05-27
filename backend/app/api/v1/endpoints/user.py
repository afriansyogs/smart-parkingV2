from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import or_

from app.db.session import get_db
from app.models.parking import User, RoleEnum
from app.schemas.auth import UserResponse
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
    """
    Retrieve a user by their unique ID.
    
    - **user_id**: The UUID of the user to retrieve
    - Returns: Complete user information including ID, username, email, role, and timestamps
    - Raises: 404 if user not found, 403 if requester is not admin
    """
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
    response_model=List[UserResponse],
    status_code=status.HTTP_200_OK,
    summary="Search users by username",
    description="Searches for users by partial username match (case-insensitive). Requires admin privileges to execute.",
    responses={
        200: {"description": "Search completed, returns list of matching users (may be empty)"},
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
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
) -> List[User]:
    """
    Search for users by username using partial matching.
    
    - **username**: Partial or full username to search (will match case-insensitively)
    - Returns: List of users whose username contains the search term
    - Returns: Empty list if no matches found
    """
    result = await db.execute(
        select(User).where(
            User.username.ilike(f"%{username}%")
        )
    )
    users = result.scalars().all()
    
    return users


@router.get(
    "/filter/by-role",
    response_model=List[UserResponse],
    status_code=status.HTTP_200_OK,
    summary="Filter users by role",
    description="Retrieves all users filtered by their role (admin or staff). Requires admin privileges to execute.",
    responses={
        200: {"description": "Filter completed, returns list of users with specified role"},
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
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
) -> List[User]:
    """
    Filter and retrieve all users by their role.
    
    - **role**: The role to filter by ('admin' or 'staff')
    - Returns: List of all users with the specified role
    - Returns: Empty list if no users with that role exist
    - Raises: 400 if role is not 'admin' or 'staff'
    """
    valid_roles = [e.value for e in RoleEnum]
    
    if role not in valid_roles:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid role '{role}'. Valid roles are: {', '.join(valid_roles)}"
        )
    
    role_enum = RoleEnum(role)
    result = await db.execute(
        select(User).where(User.role == role_enum)
    )
    users = result.scalars().all()
    
    return users


@router.get(
    "",
    response_model=List[UserResponse],
    status_code=status.HTTP_200_OK,
    summary="Get all users",
    description="Retrieves a list of all users in the system. Requires admin privileges to execute.",
    responses={
        200: {"description": "All users retrieved successfully"},
        401: {"description": "Authentication failed or token is invalid"},
        403: {"description": "Current user is not an admin"},
    }
)
async def get_all_users(
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
) -> List[User]:
    """
    Retrieve all users from the system.
    
    - Returns: Complete list of all users in the database
    - Returns: Empty list if no users exist
    """
    result = await db.execute(select(User))
    users = result.scalars().all()
    
    return users
