export type SlotStatus = 'available' | 'occupied' | 'reserved';
export type PaymentStatus = 'paid' | 'pending' | 'unpaid';

export interface ParkingSlot {
  id: string;
  status: SlotStatus;
}

export interface RecentTicket {
  id: string;
  vehicleId: string;
  location: string;
  paymentStatus: PaymentStatus;
}

export interface IoTStatus {
  activeSensors: number;
  totalSensors: number;
  mqttOnline: boolean;
  avgLatencyMs: number;
  uptimePct: number;
}

export interface SummaryStats {
  totalSlots: number;
  availableSlots: number;
  occupiedSlots: number;
  todayRevenue: number;
}

export interface StatCardProps {
  label: string;
  value: string;
  sub: string;
  accentColor: string;
  valueColor?: string;
  trend?: 'up' | 'down';
  trendColor?: string;
  icon: React.ReactNode;
}

export interface LevelSelectorProps {
  selected: 1 | 2 | 3;
  onChange: (level: 1 | 2 | 3) => void;
}

export interface LegendItemProps {
  color: string;
  label: string;
}

export interface SlotLegendItemProps {
  color: string;
  textColor: string;
  label: string;
}

export interface SlotCellProps {
  slot: ParkingSlot;
}

export interface RecentTicketRowProps {
  ticket: RecentTicket;
}

export interface IoTStatusCardProps {
  status: IoTStatus;
}
