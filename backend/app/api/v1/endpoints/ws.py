import asyncio
import json
from typing import List, Dict
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, desc
from datetime import datetime, timedelta, timezone

from app.db.session import AsyncSessionLocal
from app.models.parking import Ticket, TicketStatusEnum
from app.services import serial

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        self._broadcaster_task = None

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        # Ensure broadcaster is running
        if not self._broadcaster_task or self._broadcaster_task.done():
            self._broadcaster_task = asyncio.create_task(self._periodic_broadcast_loop())

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast_json(self, message: dict):
        for connection in list(self.active_connections):
            try:
                await connection.send_json(message)
            except Exception:
                if connection in self.active_connections:
                    self.active_connections.remove(connection)

    async def _periodic_broadcast_loop(self):
        while self.active_connections:
            try:
                await broadcast_dashboard_update()
            except Exception:
                pass
            await asyncio.sleep(5)

manager = ConnectionManager()


TOTAL_SLOTS = 3

async def fetch_dashboard_metrics(db: AsyncSession) -> dict:
    today = datetime.now(timezone.utc).date()
    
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
    
    SLOT_MAP = {1: "1", 2: "2", 3: "3"}
    
    if serial.state["hardware_connected"]:
        avail_set = serial.state["latest_available_slots"].intersection({1, 2, 3})
        available_slots = len(avail_set)
        active_parking = TOTAL_SLOTS - available_slots
        occupied_slots = [slot for slot in [1, 2, 3] if slot not in avail_set]
    else:
        active_stmt = select(func.count(Ticket.id)).where(Ticket.status == TicketStatusEnum.PENDING).where(func.date(Ticket.entry_time) == today)
        active_res = await db.execute(active_stmt)
        active_parking = active_res.scalar() or 0
        available_slots = max(0, TOTAL_SLOTS - active_parking)
        
        active_tickets_stmt = select(Ticket).where(Ticket.status == TicketStatusEnum.PENDING)
        active_tickets_res = await db.execute(active_tickets_stmt)
        active_tickets = active_tickets_res.scalars().all()
        occupied_slots = {t.slot_parking for t in active_tickets}
        
    smart_parking_area = [
        {"slot_parking": SLOT_MAP[slot], "status": "OCCUPIED"}
        for slot in occupied_slots if slot in SLOT_MAP
    ]
    
    payload = {
        "smartParkingArea": smart_parking_area,
        "activeParking": active_parking,
        "availableSlot": available_slots,
        "recentLog": recent_log,
        "totalRevenue": total_revenue,
        "totalCar": total_car,
        "hardware_connected": serial.state["hardware_connected"]
    }
    return payload

async def broadcast_dashboard_update():
    async with AsyncSessionLocal() as db:
        payload = await fetch_dashboard_metrics(db)
    
    message = {
        "type": "dashboard_update",
        "data": payload
    }
    await manager.broadcast_json(message)

# Register WebSocket broadcast
serial.on_data_received_cb = broadcast_dashboard_update

@router.websocket("/dashboard")
async def websocket_dashboard(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        # Push initial data
        async with AsyncSessionLocal() as db:
            payload = await fetch_dashboard_metrics(db)
        await websocket.send_json({
            "type": "dashboard_update",
            "data": payload
        })
        
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
