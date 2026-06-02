import type { StatusBadgeProps } from '@/types/ticket-log';

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = {
    paid: { bg: '#D1FAE5', text: '#065F46', dot: '#22C55E', label: 'Lunas' },
    pending: { bg: '#FEF3C7', text: '#92400E', dot: '#F59E0B', label: 'Menunggu' },
    unpaid: { bg: '#FEE2E2', text: '#991B1B', dot: '#EF4444', label: 'Belum Bayar' },
  } as const;

  const { bg, text, dot, label } = config[status];

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ background: bg, color: text }}
    >
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: dot }} />
      {label}
    </span>
  );
}
