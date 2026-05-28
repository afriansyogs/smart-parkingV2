import type { RecentTicketRowProps } from '@/types/dashboard';

export function RecentTicketRow({ ticket }: RecentTicketRowProps) {
  const badge = {
    paid: { bg: '#D1FAE5', text: '#065F46', label: 'Lunas' },
    pending: { bg: '#FEF3C7', text: '#92400E', label: 'Menunggu' },
    unpaid: { bg: '#FEE2E2', text: '#991B1B', label: 'Belum Bayar' },
  } as const;

  const { bg, text, label } = badge[ticket.paymentStatus];

  return (
    <div className="flex items-center justify-between py-2.5 border-b border-[#F4F6F8] last:border-b-0">
      <div>
        <p className="font-mono text-xs font-semibold text-[#2563EB]">{ticket.id}</p>
        <p className="text-xs font-semibold text-[#1F2937]">{ticket.vehicleId}</p>
        <p className="text-xs text-[#6B7280]">{ticket.location}</p>
      </div>
      <span className="text-xs font-semibold px-2 py-1 rounded-full" style={{ background: bg, color: text }}>
        {label}
      </span>
    </div>
  );
}
