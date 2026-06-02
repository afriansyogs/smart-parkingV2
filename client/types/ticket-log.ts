export type PaymentStatus = 'paid' | 'pending' | 'unpaid';

export type FilterStatus = 'all' | PaymentStatus;

export interface TicketLog {
  id: string;
  vehicleId: string;
  entryTime: string;
  exitTime: string | null;
  duration: string;
  location: string;
  totalFee: number;
  paymentStatus: PaymentStatus;
  date: string;
}

export interface SummaryStats {
  totalTickets: number;
  paidCount: number;
  pendingCount: number;
  totalRevenue: number;
}

export interface StatCardProps {
  label: string;
  value: string;
  sub: string;
  accentColor: string;
  valueColor?: string;
  icon: React.ReactNode;
}

export interface FilterButtonProps {
  label: string;
  dotColor?: string;
  isActive: boolean;
  onClick: () => void;
}

export interface LogRowProps {
  log: TicketLog;
  isSelected: boolean;
  onClick: () => void;
}

export interface StatusBadgeProps {
  status: PaymentStatus;
}

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export interface PageBtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isActive?: boolean;
  children: React.ReactNode;
}

export interface DetailDrawerProps {
  log: TicketLog;
  onClose: () => void;
}
