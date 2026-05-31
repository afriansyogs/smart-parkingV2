import type { SystemStatus } from '@/types/scanner';

interface StatusIndicatorProps {
  status: SystemStatus;
}

export function StatusIndicator({ status }: StatusIndicatorProps) {
  return (
    <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-5">
      <h3 className="text-sm font-semibold text-[#1F2937] mb-4">System Status</h3>
      <div className="space-y-3">
        <div className="flex items-center justify-between p-2.5 bg-[#F4F6F8] rounded-lg">
          <span className="text-[#6B7280] text-xs font-medium">System</span>
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${status.online ? 'bg-[#10B981] animate-pulse' : 'bg-[#EF4444]'}`} />
            <span className={`text-xs font-semibold ${status.online ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
              {status.online ? 'Online' : 'Offline'}
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between p-2.5 bg-[#F4F6F8] rounded-lg">
          <span className="text-[#6B7280] text-xs font-medium">IoT Connected</span>
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${status.iotConnected ? 'bg-[#10B981] animate-pulse' : 'bg-[#EF4444]'}`} />
            <span className={`text-xs font-semibold ${status.iotConnected ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
              {status.iotConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between p-2.5 bg-[#F4F6F8] rounded-lg">
          <span className="text-[#6B7280] text-xs font-medium">Ticket Detected</span>
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${status.ticketDetected ? 'bg-[#F59E0B]' : 'bg-[#D1D5DB]'}`} />
            <span className={`text-xs font-semibold ${status.ticketDetected ? 'text-[#F59E0B]' : 'text-[#6B7280]'}`}>
              {status.ticketDetected ? 'Detected' : 'Waiting'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
