import type { FilterButtonProps } from '@/types/ticket-log';

export function FilterButton({ label, dotColor, isActive, onClick }: FilterButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
        isActive
          ? 'bg-[#EFF6FF] border-[#2563EB] text-[#2563EB]'
          : 'bg-white border-[#E6E8EC] text-[#6B7280] hover:bg-[#F4F6F8]'
      }`}
    >
      {dotColor && <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: dotColor }} />}
      {label}
    </button>
  );
}
