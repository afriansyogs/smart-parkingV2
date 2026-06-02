import type { IoTStatusCardProps } from '@/types/dashboard';

export function IoTStatusCard({ status }: IoTStatusCardProps) {
  return (
    <div className="space-y-0">
      {[
        { label: 'Sensor Aktif', value: `${status.activeSensors} / ${status.totalSensors}` },
        { label: 'Latensi Rata-rata', value: `${status.avgLatencyMs} ms` },
        { label: 'Uptime Sistem', value: `${status.uptimePct}%`, valueColor: '#16A34A' },
      ].map(({ label, value, valueColor }) => (
        <div key={label} className="flex items-center justify-between py-2 border-b border-[#F4F6F8] last:border-b-0">
          <span className="text-xs text-[#6B7280]">{label}</span>
          <span className="text-xs font-semibold" style={{ color: valueColor ?? '#1F2937' }}>{value}</span>
        </div>
      ))}
      <div className="flex items-center justify-between py-2">
        <span className="text-xs text-[#6B7280]">Koneksi MQTT</span>
        <span className="flex items-center gap-1.5 text-xs font-semibold text-[#22C55E]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse" />
          {status.mqttOnline ? 'Online' : 'Offline'}
        </span>
      </div>
    </div>
  );
}
