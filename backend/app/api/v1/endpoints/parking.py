from datetime import datetime, timezone
import math
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, and_

from app.db.session import get_db
from app.models.parking import Ticket, TicketStatusEnum, User, RoleEnum
from app.schemas.ticket import TicketCreate, TicketUpdate, TicketResponse, PaginatedTicketResponse
from app.api.deps import get_current_user

def get_authorized_user(current_user: User = Depends(get_current_user)):
    if current_user.role not in [RoleEnum.ADMIN, RoleEnum.STAFF]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions. Only admin and staff users can access this resource."
        )
    return current_user

router = APIRouter()


@router.post(
    "",
    response_model=TicketResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create parking ticket",
    description="Creates a new parking ticket. Requires admin or staff privileges.",
)
async def create_ticket(
    ticket_data: TicketCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_authorized_user)
) -> Ticket:
    ticket = Ticket(
        user_id=ticket_data.user_id,
        slot_parking=ticket_data.slot_parking,
        entry_time=ticket_data.entry_time,
        exit_time=ticket_data.exit_time,
        duration_parking=ticket_data.duration_parking,
        price=ticket_data.price,
        status=TicketStatusEnum(ticket_data.status)
    )
    
    db.add(ticket)
    await db.commit()
    await db.refresh(ticket)
    
    return ticket


@router.get(
    "",
    response_model=PaginatedTicketResponse,
    status_code=status.HTTP_200_OK,
    summary="Get all parking tickets",
    description="Retrieves all parking tickets with pagination support. Supports filtering by status. Requires admin or staff privileges.",
)
async def get_all_tickets(
    skip: int = Query(0, ge=0, description="Number of tickets to skip"),
    limit: int = Query(10, ge=1, le=100, description="Number of tickets to return (max 100)"),
    search: str = Query(None, description="Search by Ticket ID"),
    status_filter: str = Query(None, description="Filter by status. Valid values: PENDING, PAID. Leave empty to include all statuses"),
    start_date: datetime = Query(None, description="Filter by entry time start date"),
    end_date: datetime = Query(None, description="Filter by entry time end date"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_authorized_user)
) -> PaginatedTicketResponse:
    filters = []
    
    if search:
        filters.append(Ticket.id.ilike(f"%{search}%"))
        
    if start_date:
        filters.append(Ticket.entry_time >= start_date)
        
    if end_date:
        filters.append(Ticket.entry_time <= end_date)
    
    if status_filter:
        valid_statuses = [e.value for e in TicketStatusEnum]
        if status_filter not in valid_statuses:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid status '{status_filter}'. Valid statuses are: {', '.join(valid_statuses)}"
            )
        filters.append(Ticket.status == TicketStatusEnum(status_filter))
    
    where_clause = and_(*filters) if filters else True
    
    count_query = select(func.count(Ticket.id)).where(where_clause)
    count_result = await db.execute(count_query)
    total = count_result.scalar() or 0
    
    result = await db.execute(
        select(Ticket).where(where_clause).offset(skip).limit(limit).order_by(Ticket.updated_at.desc())
    )
    tickets = result.scalars().all()
    
    page = (skip // limit) + 1 if limit > 0 else 1
    pages = (total + limit - 1) // limit if limit > 0 else 1
    
    return PaginatedTicketResponse(
        items=tickets,
        total=total,
        skip=skip,
        limit=limit,
        page=page,
        pages=pages
    )


@router.get(
    "/{ticket_id}",
    response_model=TicketResponse,
    status_code=status.HTTP_200_OK,
    summary="Get parking ticket by ID",
    description="Retrieves a specific parking ticket by its ID. Requires admin or staff privileges.",
)
async def get_ticket_by_id(
    ticket_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_authorized_user)
) -> Ticket:
    result = await db.execute(select(Ticket).where(Ticket.id == ticket_id))
    ticket = result.scalars().first()
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID '{ticket_id}' not found."
        )
    
    return ticket


@router.patch(
    "/{ticket_id}",
    response_model=TicketResponse,
    status_code=status.HTTP_200_OK,
    summary="Update parking ticket",
    description="Updates an existing parking ticket. Requires admin or staff privileges.",
)
async def update_ticket(
    ticket_id: str,
    ticket_data: TicketUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_authorized_user)
) -> Ticket:
    result = await db.execute(select(Ticket).where(Ticket.id == ticket_id))
    ticket = result.scalars().first()
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID '{ticket_id}' not found."
        )
    
    if ticket_data.exit_time is not None:
        ticket.exit_time = ticket_data.exit_time
    if ticket_data.duration_parking is not None:
        ticket.duration_parking = ticket_data.duration_parking
    if ticket_data.price is not None:
        ticket.price = ticket_data.price
    if ticket_data.status is not None:
        valid_statuses = [e.value for e in TicketStatusEnum]
        if ticket_data.status not in valid_statuses:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid status '{ticket_data.status}'. Valid statuses are: {', '.join(valid_statuses)}"
            )
        ticket.status = TicketStatusEnum(ticket_data.status)
    
    await db.commit()
    await db.refresh(ticket)
    
    return ticket

# payment 
@router.post(
    "/{ticket_id}/scan",
    response_model=TicketResponse,
    status_code=status.HTTP_200_OK,
    summary="Scan parking ticket and calculate fee",
    description="Calculates the parking duration and amount due for a ticket ID. If already paid, returns an error. Requires admin or staff privileges.",
)
async def scan_ticket(
    ticket_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_authorized_user)
) -> Ticket:
    result = await db.execute(select(Ticket).where(Ticket.id == ticket_id))
    ticket = result.scalars().first()
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID '{ticket_id}' not found."
        )
        
    if ticket.status == TicketStatusEnum.PAID:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ticket has already been paid and cannot be scanned again."
        )
        
    # Calculate duration and fee
    entry_time = ticket.entry_time
    if entry_time.tzinfo is None:
        entry_time = entry_time.replace(tzinfo=timezone.utc)
        
    current_time = datetime.now(timezone.utc)
    duration_seconds = (current_time - entry_time).total_seconds()
    duration_hours = max(0.0, duration_seconds / 3600.0)
    
    # Round up to next full hour
    hours_charged = math.ceil(duration_hours)
    if hours_charged <= 0:
        hours_charged = 1
        
    price = hours_charged * 5000
    
    # Update ticket details in database
    ticket.exit_time = current_time
    ticket.duration_parking = duration_hours
    ticket.price = price
    
    db.add(ticket)
    await db.commit()
    await db.refresh(ticket)
    
    return ticket


@router.post(
    "/{ticket_id}/pay",
    response_model=TicketResponse,
    status_code=status.HTTP_200_OK,
    summary="Pay parking ticket",
    description="Marks a ticket as PAID. Requires admin or staff privileges.",
)
async def pay_ticket(
    ticket_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_authorized_user)
) -> Ticket:
    result = await db.execute(select(Ticket).where(Ticket.id == ticket_id))
    ticket = result.scalars().first()
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID '{ticket_id}' not found."
        )
        
    ticket.status = TicketStatusEnum.PAID
    
    db.add(ticket)
    await db.commit()
    await db.refresh(ticket)
    
    # Trigger open exit gate servo
    try:
        from app.services.serial import send_serial_data
        await send_serial_data('{"gate_out":1}\n')
    except Exception as e:
        import logging
        logging.getLogger(__name__).error(f"Failed to send gate_out serial trigger: {e}")
        
    return ticket


@router.delete(
    "/{ticket_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete parking ticket",
    description="Deletes a parking ticket. Requires admin or staff privileges.",
)
async def delete_ticket(
    ticket_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_authorized_user)
) -> None:
    result = await db.execute(select(Ticket).where(Ticket.id == ticket_id))
    ticket = result.scalars().first()
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID '{ticket_id}' not found."
        )
    
    await db.delete(ticket)
    await db.commit()
