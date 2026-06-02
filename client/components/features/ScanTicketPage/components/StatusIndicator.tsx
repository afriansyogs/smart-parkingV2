import type { StatusIndicatorProps } from '@/types/scanner';

export function StatusIndicator({ label, status, variant = 'green', activeLabel }: StatusIndicatorProps) {
  const dotColor =
    variant === 'cyan' ? 'bg-[#06B6D4]' :
    variant === 'gray' ? 'bg-gray-400' :
    status ? 'bg-[#22C55E]' : 'bg-[#EF4444]';

  const textColor =
    variant === 'cyan' ? 'text-[#06B6D4]' :
    variant === 'gray' ? 'text-gray-400' :
    status ? 'text-[#22C55E]' : 'text-[#EF4444]';

  const displayLabel = activeLabel ?? (status ? 'Terhubung' : 'Terputus');

  return (
    <div className="flex items-center justify-between p-2.5 bg-[#F4F6F8] rounded-lg">
      <span className="text-[#6B7280] text-xs font-medium">{label}</span>
      <div className={`flex items-center gap-1.5 text-xs font-semibold ${textColor}`}>
        <span className={`w-2 h-2 rounded-full ${dotColor} ${status ? 'animate-pulse' : ''}`} />
        {displayLabel}
      </div>
    </div>
  );
}
