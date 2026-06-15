from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func

from app.db.session import get_db
from app.models.parking import Ticket, TicketStatusEnum, User
from app.schemas.dashboard import AnalyticResponse, AnalyticDataPoint
from app.api.deps import get_current_user

router = APIRouter()

@router.get(
    "/chart/7-days", 
    response_model=AnalyticResponse, 
    status_code=status.HTTP_200_OK, 
    summary="Get 7-day analytics chart", 
    description="Returns total revenue and total cars per day for the last 7 days."
)
async def get_7_days_analytics(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> AnalyticResponse:
    today = datetime.now(timezone.utc).date()
    start_date = today - timedelta(days=6) 

    stmt = (
        select(
            func.date(Ticket.exit_time).label("date"),
            func.coalesce(func.sum(Ticket.price), 0).label("total_revenue"),
            func.count(Ticket.id).label("total_cars")
        )
        .where(Ticket.exit_time >= start_date)
        .where(Ticket.exit_time < today + timedelta(days=1))
        .where(Ticket.status == TicketStatusEnum.PAID)
        .group_by(func.date(Ticket.exit_time))
        .order_by(func.date(Ticket.exit_time))
    )
    result = await db.execute(stmt)
    rows = result.all()

    data_dict = {row.date: {"revenue": int(row.total_revenue), "cars": row.total_cars} for row in rows}
    
    analytics_data = []
    for i in range(7):
        current_date = start_date + timedelta(days=i)
        if current_date in data_dict:
            analytics_data.append(AnalyticDataPoint(
                date=current_date,
                total_revenue=data_dict[current_date]["revenue"],
                total_cars=data_dict[current_date]["cars"]
            ))
        else:
            analytics_data.append(AnalyticDataPoint(
                date=current_date,
                total_revenue=0,
                total_cars=0
            ))

    return AnalyticResponse(status="success", data=analytics_data)
