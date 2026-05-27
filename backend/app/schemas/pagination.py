from typing import List
from pydantic import BaseModel, Field
from app.schemas.auth import UserResponse


class PaginatedUserResponse(BaseModel):
    """Paginated response for user data"""
    
    items: List[UserResponse] = Field(..., description="List of users")
    total: int = Field(..., description="Total number of users available")
    skip: int = Field(..., description="Number of users skipped")
    limit: int = Field(..., description="Number of users per page")
    page: int = Field(..., description="Current page number (1-indexed)")
    pages: int = Field(..., description="Total number of pages")
    
    class Config:
        from_attributes = True
