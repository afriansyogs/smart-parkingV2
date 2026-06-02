from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class TicketCreate(BaseModel):
    """Create parking ticket"""
    user_id: Optional[str] = Field(None, description="User ID (optional)")
    slot_parking: int = Field(..., description="Parking slot number")
    entry_time: datetime = Field(..., description="Entry time")
    exit_time: Optional[datetime] = Field(None, description="Exit time")
    duration_parking: Optional[float] = Field(None, description="Duration in hours")
    price: Optional[int] = Field(None, description="Price in cents")
    status: str = Field("PENDING", description="Ticket status: PENDING or PAID")


class TicketUpdate(BaseModel):
    """Update parking ticket"""
    exit_time: Optional[datetime] = Field(None, description="Exit time")
    duration_parking: Optional[float] = Field(None, description="Duration in hours")
    price: Optional[int] = Field(None, description="Price in cents")
    status: Optional[str] = Field(None, description="Ticket status: PENDING or PAID")


class TicketResponse(BaseModel):
    """Parking ticket response"""
    id: str
    user_id: Optional[str]
    slot_parking: int
    entry_time: datetime
    exit_time: Optional[datetime]
    duration_parking: Optional[float]
    price: Optional[int]
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class PaginatedTicketResponse(BaseModel):
    """Paginated parking tickets response"""
    items: list[TicketResponse] = Field(..., description="List of tickets")
    total: int = Field(..., description="Total number of tickets available")
    skip: int = Field(..., description="Number of tickets skipped")
    limit: int = Field(..., description="Number of tickets per page")
    page: int = Field(..., description="Current page number (1-indexed)")
    pages: int = Field(..., description="Total number of pages")

    class Config:
        from_attributes = True
