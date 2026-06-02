from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from datetime import datetime, timedelta

from app.db.session import get_db
from app.models.parking import Ticket, TicketStatusEnum
from app.api.deps import get_current_admin

router = APIRouter()


@router.get(
    "/revenue/total",
    status_code=status.HTTP_200_OK,
    summary="Get total revenue",
    description="Retrieves the total revenue from all paid tickets. Requires admin privileges.",
)
async def get_total_revenue(
    db: AsyncSession = Depends(get_db),
    current_admin: str = Depends(get_current_admin)
):
    result = await db.execute(
        select(func.sum(Ticket.price)).where(Ticket.status == TicketStatusEnum.PAID)
    )
    total_revenue = result.scalar() or 0
    
    return {
        "total_revenue": total_revenue,
        "currency": "cents"
    }


@router.get(
    "/cars/in",
    status_code=status.HTTP_200_OK,
    summary="Get total cars entered",
    description="Retrieves the count of cars that have entered the parking. Requires admin privileges.",
)
async def get_cars_in(
    db: AsyncSession = Depends(get_db),
    current_admin: str = Depends(get_current_admin)
):
    result = await db.execute(
        select(func.count(Ticket.id)).where(Ticket.entry_time.isnot(None))
    )
    total_cars_in = result.scalar() or 0
    
    return {
        "total_cars_in": total_cars_in
    }


@router.get(
    "/cars/out",
    status_code=status.HTTP_200_OK,
    summary="Get total cars exited",
    description="Retrieves the count of cars that have exited the parking. Requires admin privileges.",
)
async def get_cars_out(
    db: AsyncSession = Depends(get_db),
    current_admin: str = Depends(get_current_admin)
):
    result = await db.execute(
        select(func.count(Ticket.id)).where(Ticket.exit_time.isnot(None))
    )
    total_cars_out = result.scalar() or 0
    
    return {
        "total_cars_out": total_cars_out
    }


@router.get(
    "/revenue/chart",
    status_code=status.HTTP_200_OK,
    summary="Get revenue chart data",
    description="Retrieves revenue data for the last 7 days for charting. Requires admin privileges.",
)
async def get_revenue_chart(
    days: int = Query(7, ge=1, le=30, description="Number of days to retrieve (default: 7, max: 30)"),
    db: AsyncSession = Depends(get_db),
    current_admin: str = Depends(get_current_admin)
):
    chart_data = []
    
    for i in range(days):
        date = datetime.now() - timedelta(days=i)
        date_start = date.replace(hour=0, minute=0, second=0, microsecond=0)
        date_end = date.replace(hour=23, minute=59, second=59, microsecond=999999)
        
        result = await db.execute(
            select(func.sum(Ticket.price)).where(
                (Ticket.status == TicketStatusEnum.PAID) &
                (Ticket.entry_time >= date_start) &
                (Ticket.entry_time <= date_end)
            )
        )
        daily_revenue = result.scalar() or 0
        
        chart_data.append({
            "date": date.strftime("%Y-%m-%d"),
            "revenue": daily_revenue
        })
    
    chart_data.reverse()
    
    return {
        "period_days": days,
        "chart_data": chart_data
    }
