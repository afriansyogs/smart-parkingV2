import type { ScanResult } from '@/types/scanner';

interface TicketDetailsProps {
  ticketData: ScanResult;
  onStopScanning: () => void;
}

export function TicketDetails({ ticketData, onStopScanning }: TicketDetailsProps) {
  const data = ticketData.data;
  const amount = data ? (data.totalFee / 5000).toFixed(2) : '1.125';  // Amount in thousands of Rp at Rp5000/hour
  const durationLabel = data
    ? `${Math.floor(data.duration / 60)}h ${data.duration % 60}m`
    : '2h 15m';

  return (
    <div className="space-y-4">
      {/* Ticket ID Card */}
      <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-6">
        <div className="space-y-4">
          <div>
            <p className="text-[#6B7280] text-xs font-medium mb-1">TICKET ID</p>
            <p className="text-[#1F2937] text-2xl font-bold">#{data?.ticketNumber ?? 'A102'}</p>
          </div>

          <div className="flex items-start justify-between">
            <div>
              <p className="text-[#6B7280] text-xs font-medium mb-1">ASSIGNED SLOT</p>
              <p className="text-[#1F2937] text-lg font-semibold">
                {data?.location ?? 'Slot B-42'}
              </p>
            </div>
            <div className="px-3 py-1 bg-amber-50 rounded-full">
              <p className="text-[#F59E0B] text-xs font-bold">Pending</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#E6E8EC]">
            <div>
              <p className="text-[#6B7280] text-xs font-medium mb-1">ENTRY TIME</p>
              <p className="text-[#1F2937] text-sm font-semibold">
                {data?.entryTime ?? '14:30 PM'}
              </p>
            </div>
            <div>
              <p className="text-[#6B7280] text-xs font-medium mb-1">DURATION</p>
              <p className="text-[#1F2937] text-sm font-semibold">
                {durationLabel}
              </p>
            </div>
          </div>

          <div>
            <p className="text-[#6B7280] text-xs font-medium mb-1">VEHICLE TYPE</p>
            <p className="text-[#1F2937] text-sm font-semibold">
              Standard
            </p>
          </div>
        </div>
      </div>

      {/* Total Amount */}
      <div className="bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] rounded-xl p-6 text-white">
        <p className="text-sm font-medium opacity-90 mb-1">Total Amount</p>
        <p className="text-4xl font-bold mb-2">Rp{Math.floor(parseFloat(amount) * 10000).toLocaleString('id-ID')}</p>
        <p className="text-xs opacity-75">IDR / Jam</p>
      </div>

      {/* Pay Now Button */}
      <button className="w-full px-4 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold rounded-lg transition flex items-center justify-center gap-2">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 11h18M3 11c0-1.1.9-2 2-2h14c1.1 0 2 .9 2 2M3 11c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2" />
          <rect x="3" y="11" width="18" height="10" rx="2" />
          <circle cx="15" cy="16" r="1" fill="currentColor" />
        </svg>
        Pay Now
      </button>

      {/* Rescan Button */}
      <button
        onClick={onStopScanning}
        className="w-full px-4 py-3 bg-white border border-[#E6E8EC] text-[#1F2937] font-semibold rounded-lg hover:bg-[#F4F6F8] transition"
      >
        Rescan Ticket
      </button>
    </div>
  );
}
