import type { StatCardProps } from '@/types/dashboard';

export function StatCard({ label, value, sub, accentColor, valueColor, trend, trendColor, icon }: StatCardProps) {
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
