import type { LogRowProps } from '@/types/ticket-log';
import { StatusBadge } from './StatusBadge';

export function LogRow({ log, isSelected, onClick }: LogRowProps) {
  return (
    <tr
      onClick={onClick}
      className={`cursor-pointer border-b border-[#F4F6F8] transition-colors ${
        isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-[#F9FAFB]'
      }`}
    >
      <td className="px-3 py-3">
        <span className="font-mono text-xs font-semibold text-[#2563EB]">{log.id}</span>
      </td>
      <td className="px-3 py-3">
        <span className="font-semibold text-[#1F2937]">{log.vehicleId}</span>
      </td>
      <td className="px-3 py-3">
        <span className="text-xs text-[#6B7280] block">{log.date}</span>
        <span className="font-medium text-[#1F2937]">{log.entryTime}</span>
      </td>
      <td className="px-3 py-3">
        <span className="font-medium text-[#1F2937]">{log.exitTime ?? '—'}</span>
      </td>
      <td className="px-3 py-3">
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
            log.duration === 'Aktif' ? 'bg-[#EFF6FF] text-[#2563EB]' : 'bg-[#F4F6F8] text-[#1F2937]'
          }`}
        >
          {log.duration}
        </span>
      </td>
      <td className="px-3 py-3 text-[#6B7280] text-xs">{log.location}</td>
      <td className="px-3 py-3">
        <span className="font-semibold text-[#1F2937]">
          {log.totalFee > 0 ? `Rp ${log.totalFee.toLocaleString('id-ID')}` : '—'}
        </span>
      </td>
      <td className="px-3 py-3">
        <StatusBadge status={log.paymentStatus} />
      </td>
      <td className="px-3 py-3">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
          className="flex items-center gap-1 px-2 py-1 rounded-md border border-[#E6E8EC] bg-white text-[#6B7280] text-xs hover:bg-[#F4F6F8] hover:text-[#1F2937] transition-colors"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          Detail
        </button>
      </td>
    </tr>
  );
}
