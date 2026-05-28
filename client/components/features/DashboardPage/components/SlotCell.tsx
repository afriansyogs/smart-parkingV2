import type { SlotCellProps } from '@/types/dashboard';

export function SlotCell({ slot }: SlotCellProps) {
  const config = {
    available: { bg: '#D1FAE5', text: '#065F46' },
    occupied: { bg: '#FEE2E2', text: '#991B1B' },
    reserved: { bg: '#FEF3C7', text: '#92400E' },
  } as const;

  const { bg, text } = config[slot.status] ?? { bg: '#E6E8EC', text: '#6B7280' };

  return (
    <div
      title={`Slot ${slot.id} — ${slot.status}`}
      className="aspect-square rounded-md flex items-center justify-center text-[9px] font-bold cursor-pointer hover:scale-110 transition-transform"
      style={{ background: bg, color: text }}
    >
      {slot.id}
    </div>
  );
}
