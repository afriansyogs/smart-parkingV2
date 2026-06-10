import asyncio
from typing import List, Dict
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, desc
from datetime import datetime, timedelta, timezone

from app.db.session import AsyncSessionLocal
from app.models.parking import Ticket, TicketStatusEnum

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)

manager = ConnectionManager()


TOTAL_SLOTS = 3

async def fetch_dashboard_metrics(db: AsyncSession) -> dict:
    today = datetime.now(timezone.utc).date()
    
    active_stmt = select(func.count(Ticket.id)).where(Ticket.status == TicketStatusEnum.PENDING).where(func.date(Ticket.entry_time) == today)
    active_res = await db.execute(active_stmt)
    active_parking = active_res.scalar() or 0
    
    available_slots = max(0, TOTAL_SLOTS - active_parking)
    
    revenue_stmt = select(func.coalesce(func.sum(Ticket.price), 0)).where(Ticket.status == TicketStatusEnum.PAID).where(func.date(Ticket.exit_time) == today)
    revenue_res = await db.execute(revenue_stmt)
    total_revenue = int(revenue_res.scalar() or 0)
    
    # total car
    total_car_stmt = select(func.count(Ticket.id)).where(func.date(Ticket.entry_time) == today)
    total_car_res = await db.execute(total_car_stmt)
    total_car = total_car_res.scalar() or 0
    
    # recent log
    recent_stmt = select(Ticket).order_by(desc(Ticket.entry_time)).limit(3)
    recent_res = await db.execute(recent_stmt)
    recent_tickets = recent_res.scalars().all()
    recent_log = [
        {
            "ticket_id": str(t.id),
            "slot_parking": t.slot_parking,
            "entry_time": t.entry_time.isoformat(),
            "status": t.status.value
        }
        for t in recent_tickets
    ]
    
    # slot status
    active_tickets_stmt = select(Ticket).where(Ticket.status == TicketStatusEnum.PENDING)
    active_tickets_res = await db.execute(active_tickets_stmt)
    active_tickets = active_tickets_res.scalars().all()
    
    occupied_slots = {t.slot_parking for t in active_tickets}
    smart_parking_area = [
        {"slot_parking": slot, "status": "OCCUPIED"}
        for slot in occupied_slots
    ]
    
    payload = {
        "smartParkingArea": smart_parking_area,
        "activeParking": active_parking,
        "availableSlot": available_slots,
        "recentLog": recent_log,
        "totalRevenue": total_revenue,
        "totalCar": total_car
    }
    return payload

@router.websocket("/dashboard")
async def websocket_dashboard(websocket: WebSocket):
    """
    WebSocket endpoint
    Automatically streams metrics upon connection and polls every 5 seconds.
    """
    await manager.connect(websocket)
    try:
        while True:
            async with AsyncSessionLocal() as db:
                payload = await fetch_dashboard_metrics(db)
                
            message = {
                "type": "dashboard_update",
                "data": payload
            }
            await websocket.send_json(message)
            await asyncio.sleep(5)
    except WebSocketDisconnect:
        manager.disconnect(websocket)
