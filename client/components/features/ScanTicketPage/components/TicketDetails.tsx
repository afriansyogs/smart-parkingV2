import type { TicketDetailsProps } from '@/types/scanner';

export function TicketDetails({ data, onReset }: TicketDetailsProps) {
  return (
    <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-5">
      <h3 className="text-base font-semibold text-[#1F2937] mb-4 pb-3 border-b border-[#E6E8EC]">
        Detail Tiket Terdeteksi
      </h3>

      <div className="space-y-0">
        {[
          { label: 'No Tiket', value: data.ticketNumber },
          { label: 'Waktu Masuk', value: data.entryTime },
          { label: 'Durasi', value: `${Math.floor(data.duration / 60)} Jam ${data.duration % 60} Menit` },
          { label: 'Lokasi', value: data.location },
        ].map(({ label, value }) => (
          <div key={label} className="flex justify-between items-center py-2.5 border-b border-[#F4F6F8]">
            <span className="text-[#6B7280] text-xs">{label}</span>
            <span className="text-[#1F2937] text-xs font-semibold">{value}</span>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center pt-3 pb-1 border-t border-[#E6E8EC] mt-1">
        <span className="text-[#6B7280] text-sm font-medium">Total Tagihan</span>
        <span className="text-[#1F2937] text-xl font-bold">Rp {data.totalFee.toLocaleString('id-ID')}</span>
      </div>

      <div className="flex items-center gap-2 py-2 mb-4">
        <span className="text-[#6B7280] text-xs">Status Pembayaran</span>
        <span
          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
            data.paymentStatus === 'paid'
              ? 'bg-emerald-50 text-[#10B981]'
              : 'bg-amber-50 text-[#F59E0B]'
          }`}
        >
          {data.paymentStatus === 'paid' ? 'Lunas' : 'Menunggu Pembayaran'}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <button className="w-full bg-[#2563EB] text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-[#1D4ED8] transition-colors">
          Konfirmasi & Bayar
        </button>
        <button
          onClick={onReset}
          className="w-full bg-white border border-[#E6E8EC] text-[#1F2937] py-2.5 rounded-lg text-sm font-semibold hover:bg-[#F4F6F8] transition-colors"
        >
          Batal / Pindai Ulang
        </button>
      </div>
    </div>
  );
}
