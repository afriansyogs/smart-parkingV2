from pydantic import BaseModel
from typing import List, Optional
from datetime import date, datetime

class AnalyticDataPoint(BaseModel):
    date: date
    total_revenue: int
    total_cars: int

class AnalyticResponse(BaseModel):
    status: str
    data: List[AnalyticDataPoint]

class ParkingSlotStatus(BaseModel):
    slot_parking: int
    status: str

class RecentLog(BaseModel):
    ticket_id: str
    slot_parking: int
    entry_time: datetime
    status: str

class DashboardPayload(BaseModel):
    smartParkingArea: List[ParkingSlotStatus]
    activeParking: int
    availableSlot: int
    recentLog: List[RecentLog]
    totalRevenue: int
    totalCar: int

class WebSocketMessage(BaseModel):
    type: str
    data: DashboardPayload
