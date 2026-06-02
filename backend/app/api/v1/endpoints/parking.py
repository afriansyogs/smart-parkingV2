from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func

from app.db.session import get_db
from app.models.parking import Ticket, TicketStatusEnum
from app.schemas.ticket import TicketCreate, TicketUpdate, TicketResponse, PaginatedTicketResponse
from app.api.deps import get_current_admin

router = APIRouter()


@router.post(
    "",
    response_model=TicketResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create parking ticket",
    description="Creates a new parking ticket. Requires admin privileges.",
)
async def create_ticket(
    ticket_data: TicketCreate,
    db: AsyncSession = Depends(get_db),
    current_admin: str = Depends(get_current_admin)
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
    description="Retrieves all parking tickets with pagination support. Requires admin privileges.",
)
async def get_all_tickets(
    skip: int = Query(0, ge=0, description="Number of tickets to skip"),
    limit: int = Query(10, ge=1, le=100, description="Number of tickets to return (max 100)"),
    db: AsyncSession = Depends(get_db),
    current_admin: str = Depends(get_current_admin)
) -> PaginatedTicketResponse:
    count_query = select(func.count(Ticket.id))
    count_result = await db.execute(count_query)
    total = count_result.scalar() or 0
    
    result = await db.execute(
        select(Ticket).offset(skip).limit(limit)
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
    description="Retrieves a specific parking ticket by its ID. Requires admin privileges.",
)
async def get_ticket_by_id(
    ticket_id: str,
    db: AsyncSession = Depends(get_db),
    current_admin: str = Depends(get_current_admin)
) -> Ticket:
    result = await db.execute(select(Ticket).where(Ticket.id == ticket_id))
    ticket = result.scalars().first()
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID '{ticket_id}' not found."
        )
    
    return ticket


@router.get(
    "/filter/by-status",
    response_model=PaginatedTicketResponse,
    status_code=status.HTTP_200_OK,
    summary="Filter parking tickets by status",
    description="Retrieves parking tickets filtered by status (PENDING or PAID) with pagination. Requires admin privileges.",
)
async def filter_tickets_by_status(
    status: str = Query(
        ...,
        description="Ticket status to filter by. Valid values: PENDING, PAID"
    ),
    skip: int = Query(0, ge=0, description="Number of tickets to skip"),
    limit: int = Query(10, ge=1, le=100, description="Number of tickets to return (max 100)"),
    db: AsyncSession = Depends(get_db),
    current_admin: str = Depends(get_current_admin)
) -> PaginatedTicketResponse:
    valid_statuses = [e.value for e in TicketStatusEnum]
    
    if status not in valid_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status '{status}'. Valid statuses are: {', '.join(valid_statuses)}"
        )
    
    status_enum = TicketStatusEnum(status)
    
    count_query = select(func.count(Ticket.id)).where(Ticket.status == status_enum)
    count_result = await db.execute(count_query)
    total = count_result.scalar() or 0
    
    result = await db.execute(
        select(Ticket).where(Ticket.status == status_enum).offset(skip).limit(limit)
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


@router.patch(
    "/{ticket_id}",
    response_model=TicketResponse,
    status_code=status.HTTP_200_OK,
    summary="Update parking ticket",
    description="Updates an existing parking ticket. Requires admin privileges.",
)
async def update_ticket(
    ticket_id: str,
    ticket_data: TicketUpdate,
    db: AsyncSession = Depends(get_db),
    current_admin: str = Depends(get_current_admin)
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


@router.delete(
    "/{ticket_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete parking ticket",
    description="Deletes a parking ticket. Requires admin privileges.",
)
async def delete_ticket(
    ticket_id: str,
    db: AsyncSession = Depends(get_db),
    current_admin: str = Depends(get_current_admin)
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
