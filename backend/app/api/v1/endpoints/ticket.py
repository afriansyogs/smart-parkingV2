import asyncio
import json
import logging
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status, Query, Request, Header
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
import jwt

from app.core.config import settings
from app.db.session import get_db, AsyncSessionLocal
from app.models.parking import Ticket, TicketStatusEnum, User
from app.schemas.ticket import TicketResponse
from app.services import serial

logger = logging.getLogger(__name__)

router = APIRouter()

class SSEManager:
    def __init__(self):
        self.queues = set()

    def subscribe(self) -> asyncio.Queue:
        q = asyncio.Queue()
        self.queues.add(q)
        return q

    def unsubscribe(self, q: asyncio.Queue):
        self.queues.discard(q)

    async def broadcast(self, event_name: str, data: dict):
        for q in list(self.queues):
            try:
                await q.put({"event": event_name, "data": data})
            except Exception as e:
                logger.error(f"Error putting event to queue: {e}")

sse_manager = SSEManager()

async def get_current_user_sse(
    db: AsyncSession = Depends(get_db),
    token: Optional[str] = Query(None),
    authorization: Optional[str] = Header(None)
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    final_token = None
    if authorization and authorization.startswith("Bearer "):
        final_token = authorization.split(" ")[1]
    elif token:
        final_token = token

    if not final_token:
        raise credentials_exception

    try:
        payload = jwt.decode(final_token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()
    if not user:
        raise credentials_exception
    return user

async def generate_ticket_internal(db: AsyncSession) -> Ticket:
    # list available slots from IoT
    available_slots = serial.state["latest_available_slots"]
    if not available_slots:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No parking slots available."
        )

    slot_parking = min(available_slots)

    ticket = Ticket(
        slot_parking=slot_parking,
        entry_time=datetime.now(timezone.utc),
        status=TicketStatusEnum.PENDING
    )

    db.add(ticket)
    await db.commit()
    await db.refresh(ticket)

    ticket_data = {
        "id": str(ticket.id),
        "slot_parking": ticket.slot_parking,
        "entry_time": ticket.entry_time.isoformat(),
        "status": ticket.status.value,
        "created_at": ticket.created_at.isoformat(),
        "updated_at": ticket.updated_at.isoformat(),
    }

    # Broadcast SSE clients
    await sse_manager.broadcast("ticket_generated", ticket_data)

    # Broadcast to dashboard WebSocket clients
    try:
        from app.api.v1.endpoints.ws import broadcast_dashboard_update
        await broadcast_dashboard_update()
    except Exception as ws_err:
        logger.error(f"Failed to broadcast dashboard update: {ws_err}")

    return ticket

async def handle_serial_button_press():
    logger.info("Physical gate button press detected. Generating ticket...")
    async with AsyncSessionLocal() as db:
        try:
            ticket = await generate_ticket_internal(db)
            logger.info(f"Automatically generated ticket {ticket.id} from physical button press.")
        except HTTPException as he:
            logger.warning(f"Could not generate ticket on button press: {he.detail}")
        except Exception as e:
            logger.error(f"Unexpected error generating ticket on serial button press: {e}")

# Register button callback
serial.on_button_pressed_cb = handle_serial_button_press

@router.post(
    "/generate",
    response_model=TicketResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Generate a parking ticket",
    description="Manually generates a new ticket using the nearest (lowest number) available parking slot and broadcasts it via SSE and WebSocket."
)
async def generate_ticket(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user_sse)
) -> Ticket:
    return await generate_ticket_internal(db)

@router.get(
    "/sse",
    summary="SSE Event stream for ticket generation",
    description="Listen to real-time events when new tickets are generated. Supports authentication via Authorization header or token query parameter."
)
async def sse_tickets(
    request: Request,
    current_user: User = Depends(get_current_user_sse)
):
    async def event_generator():
        q = sse_manager.subscribe()
        try:
            while True:
                if await request.is_disconnected():
                    break
                try:
                    event = await asyncio.wait_for(q.get(), timeout=2.0)
                    yield f"event: {event['event']}\ndata: {json.dumps(event['data'])}\n\n"
                except asyncio.TimeoutError:
                    yield ": keep-alive\n\n"
        finally:
            sse_manager.unsubscribe(q)

    return StreamingResponse(event_generator(), media_type="text/event-stream")
