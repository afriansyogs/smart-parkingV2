import type { DetailDrawerProps, PaymentStatus } from '@/types/ticket-log';
import { StatusBadge } from './StatusBadge';

export function DetailDrawer({ log, onClose }: DetailDrawerProps) {
  const statusLabel: Record<PaymentStatus, string> = {
    paid: 'Lunas',
    pending: 'Menunggu Pembayaran',
    unpaid: 'Belum Bayar',
  };

  const fields = [
    { label: 'No. Tiket', value: log.id },
    { label: 'Kendaraan', value: log.vehicleId },
    { label: 'Lokasi', value: log.location },
    { label: 'Waktu Masuk', value: `${log.date}, ${log.entryTime}` },
    { label: 'Waktu Keluar', value: log.exitTime ? `${log.date}, ${log.exitTime}` : 'Masih di area' },
    { label: 'Durasi', value: log.duration },
    { label: 'Total Tagihan', value: log.totalFee > 0 ? `Rp ${log.totalFee.toLocaleString('id-ID')}` : 'Belum dihitung' },
    { label: 'Status Pembayaran', value: statusLabel[log.paymentStatus] },
    { label: 'Metode Bayar', value: log.paymentStatus === 'paid' ? 'Transfer Bank' : '—' },
  ];

  return (
    <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-[#1F2937]">Detail Tiket</h3>
          <p className="text-xs text-[#6B7280] mt-0.5 font-mono">{log.id}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={log.paymentStatus} />
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E6E8EC] bg-white text-[#6B7280] text-xs hover:bg-[#F4F6F8] transition-colors">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Cetak
          </button>
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E6E8EC] bg-white text-[#6B7280] text-xs hover:bg-[#F4F6F8] transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            Tutup
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {fields.map(({ label, value }) => (
          <div key={label} className="bg-[#F4F6F8] rounded-lg p-3">
            <p className="text-xs text-[#6B7280] mb-1">{label}</p>
            <p className="text-sm font-semibold text-[#1F2937] break-words">{value}</p>
          </div>
        ))}
      </div>

      {log.paymentStatus !== 'paid' && (
        <div className="flex gap-3 mt-4 pt-4 border-t border-[#E6E8EC]">
          <button className="flex-1 bg-[#2563EB] text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-[#1D4ED8] transition-colors">
            Konfirmasi Pembayaran
          </button>
          <button className="px-5 py-2.5 bg-white border border-[#E6E8EC] text-[#1F2937] rounded-lg text-sm font-semibold hover:bg-[#F4F6F8] transition-colors">
            Cetak Tagihan
          </button>
        </div>
      )}
    </div>
  );
}
