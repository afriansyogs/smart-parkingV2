import { useState } from 'react';
import type { Ticket } from '@/hooks/useTickets';
import { StatusBadge } from './StatusBadge';
import { getAuthToken } from '@/utils/auth';

interface DetailDrawerProps {
  ticket: Ticket;
  onClose: () => void;
  onPaymentSuccess?: () => void;
}

export function DetailDrawer({ ticket, onClose, onPaymentSuccess }: DetailDrawerProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusLabel = {
    PAID: 'Lunas',
    PENDING: 'Menunggu Pembayaran',
  };

  const statusMap = {
    PAID: 'paid' as const,
    PENDING: 'pending' as const,
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '--';
    const date = new Date(dateString);
    return date.toLocaleString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC'
    });
  };

  const durationStr = ticket.duration_parking
    ? `${parseFloat(ticket.duration_parking.toString()).toFixed(1)} jam`
    : '—';

  const priceStr = ticket.price !== null && ticket.price !== undefined
    ? `Rp ${ticket.price.toLocaleString('id-ID')}`
    : 'Belum dihitung';

  const fields = [
    { label: 'No. Tiket', value: ticket.id },
    { label: 'Slot Parkir', value: `Slot ${ticket.slot_parking}` },
    { label: 'Waktu Masuk', value: formatDate(ticket.entry_time) },
    { label: 'Waktu Keluar', value: ticket.exit_time ? formatDate(ticket.exit_time) : 'Masih di area' },
    { label: 'Durasi', value: durationStr },
    { label: 'Total Tagihan', value: priceStr },
    { label: 'Status Pembayaran', value: statusLabel[ticket.status] },
    { label: 'Operator ID', value: ticket.user_id || 'Sistem AI' },
  ];

  const handleConfirmPayment = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getAuthToken();
      if (!token) throw new Error('Token otentikasi tidak ditemukan');

      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${baseUrl}/api/v1/parking/${ticket.id}/pay`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Gagal memproses pembayaran');
      }

      if (onPaymentSuccess) {
        onPaymentSuccess();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-md p-6 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-[#E6E8EC]">
        <div>
          <h3 className="text-lg font-bold text-[#1F2937]">Detail Tiket</h3>
          <p className="text-xs text-[#6B7280] mt-1 font-mono">{ticket.id}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={statusMap[ticket.status]} />
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E6E8EC] bg-white text-[#6B7280] text-xs hover:bg-[#F4F6F8] transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 text-sm text-[#991B1B] bg-[#FEE2E2] rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {fields.map(({ label, value }) => (
          <div key={label} className="bg-[#F4F6F8] rounded-lg p-3">
            <p className="text-xs text-[#6B7280] mb-1 font-medium">{label}</p>
            <p className="text-sm font-semibold text-[#1F2937] break-all">{value}</p>
          </div>
        ))}
      </div>

      {ticket.status !== 'PAID' && (
        <div className="flex gap-3 pt-4 border-t border-[#E6E8EC]">
          <button
            onClick={handleConfirmPayment}
            disabled={loading}
            className="flex-1 bg-[#2563EB] text-white py-3 rounded-lg text-sm font-semibold hover:bg-[#1D4ED8] transition-colors disabled:opacity-50 cursor-pointer text-center"
          >
            {loading ? 'Memproses...' : 'Konfirmasi Pembayaran'}
          </button>
        </div>
      )}
    </div>
  );
}

