from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from datetime import datetime, timedelta

from app.db.session import get_db
from app.models.parking import Ticket, TicketStatusEnum
from app.api.deps import get_current_admin
from app.schemas.ticket import ParkingSummaryResponse

router = APIRouter()


@router.get(
    "/parking",
    response_model=ParkingSummaryResponse,
    status_code=status.HTTP_200_OK,
    summary="Get aggregated parking summary",
    description="Retrieves total revenue, total tickets, active parking, and completed payments. Requires admin privileges.",
)
async def get_parking_summary(
    db: AsyncSession = Depends(get_db),
    current_admin: str = Depends(get_current_admin)
):
    stmt = select(
        func.coalesce(func.sum(Ticket.price).filter(Ticket.status == TicketStatusEnum.PAID), 0).label("total_revenue"),
        func.count(Ticket.id).label("total_tickets"),
        func.count(Ticket.id).filter(Ticket.status == TicketStatusEnum.PENDING).label("active_parking"),
        func.count(Ticket.id).filter(Ticket.status == TicketStatusEnum.PAID).label("completed_payments")
    )
    result = await db.execute(stmt)
    row = result.one()
    
    return ParkingSummaryResponse(
        totalRevenue=int(row.total_revenue),
        totalTickets=row.total_tickets,
        activeParking=row.active_parking,
        completedPayments=row.completed_payments
    )
