import type { LegendItemProps, SlotLegendItemProps } from '@/types/dashboard';

export function LegendItem({ color, label }: LegendItemProps) {
  return (
    <span className="flex items-center gap-1.5 text-xs text-[#6B7280]">
      <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: color }} />
      {label}
    </span>
  );
}

export function SlotLegendItem({ color, textColor, label }: SlotLegendItemProps) {
  return (
    <span className="flex items-center gap-1.5 text-xs" style={{ color: textColor }}>
      <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: color }} />
      {label}
    </span>
  );
}
