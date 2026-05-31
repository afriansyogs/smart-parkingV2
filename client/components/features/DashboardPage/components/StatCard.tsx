import type { StatCardProps } from '@/types/dashboard';

export function StatCard({ label, value, sub, accentColor, valueColor, trend, trendColor, icon }: StatCardProps) {
  const trendPrefix = trend === 'up' ? '+' : trend === 'down' ? '-' : '';

  return (
    <article className="rounded-lg border border-[#E6E8EC] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm font-medium tracking-wide text-[#4B5563]">{label}</p>
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${accentColor}1A`, color: accentColor }}
        >
          {icon}
        </span>
      </div>
      <div className="mt-5 flex items-end gap-3">
        <p className="text-[1.75rem] font-bold leading-none tracking-wide" style={{ color: valueColor ?? '#111827' }}>
          {value}
        </p>
        <p className="mb-0.5 whitespace-nowrap text-sm text-[#4B5563]" style={{ color: trendColor }}>
          {trendPrefix}
          {sub}
        </p>
      </div>
    </article>
  return (
    <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-4">
      <div className="flex items-center gap-2 mb-2" style={{ color: accentColor }}>
        {icon}
        <span className="text-xs font-medium text-[#6B7280]">{label}</span>
      </div>
      <div className="text-2xl font-bold" style={{ color: valueColor ?? '#1F2937' }}>
        {value}
      </div>
      <div className="text-xs mt-1" style={{ color: trendColor ?? '#6B7280' }}>
        {trend === 'up' && '↑ '}
        {trend === 'down' && '↓ '}
        {sub}
      </div>
    </div>
  );
}
