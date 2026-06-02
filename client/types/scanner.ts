export type PaymentStatus = 'pending' | 'paid' | 'unpaid';

export interface TicketData {
  ticketNumber: string;
  vehicleId: string;
  entryTime: string;
  duration: number;
  location: string;
  totalFee: number;
  paymentStatus: PaymentStatus;
}

export interface ScanResult {
  success: boolean;
  data?: TicketData;
  error?: string;
}

export interface CameraError {
  type: 'permission' | 'notSupported' | 'unknown';
  message: string;
}

export interface SystemStatus {
  online: boolean;
  iotConnected: boolean;
  ticketDetected: boolean;
}

export interface SignalBarsProps {
  strength: number;
}

export interface ScanFrameProps {
  scanProgress: number;
  isScanning: boolean;
}

export interface StatusIndicatorProps {
  label: string;
  status: boolean;
  variant?: 'green' | 'cyan' | 'gray';
  activeLabel?: string;
}

export interface TicketDetailsProps {
  data: TicketData;
  onReset: () => void;
}

export interface ErrorAlertProps {
  type: CameraError['type'];
  message: string;
  onDismiss: () => void;
}
