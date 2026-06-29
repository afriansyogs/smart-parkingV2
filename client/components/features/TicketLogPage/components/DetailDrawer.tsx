import { useState } from 'react';
import type { Ticket } from '@/hooks/useTickets';
import { StatusBadge } from './StatusBadge';
import { getAuthToken } from '@/utils/auth';
import { TicketIcon, XIcon, AlertCircleIcon, CheckCircleIcon } from 'lucide-react';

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
    // { label: 'Operator ID', value: ticket.user_id || 'Sistem AI' },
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
    <>
      <div className="flex items-center justify-between p-6 border-b border-[#E6E8EC] bg-[#F9FAFB]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <TicketIcon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#1F2937]">Detail Tiket</h3>
            <p className="text-xs text-[#6B7280] font-mono mt-0.5">{ticket.id}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={statusMap[ticket.status]} />
          <button onClick={onClose} className="text-[#6B7280] hover:text-[#1F2937] hover:bg-gray-100 p-2 rounded-lg transition-colors cursor-pointer">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="p-6">
        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl bg-[#FEE2E2] p-4 text-sm text-[#991B1B] border border-[#FCA5A5]">
            <AlertCircleIcon className="h-5 w-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          {fields.map(({ label, value }) => (
            <div key={label} className="bg-[#F9FAFB] border border-[#E6E8EC] rounded-xl p-4">
              <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">{label}</p>
              <p className="text-sm font-semibold text-[#1F2937] break-all">{value}</p>
            </div>
          ))}
        </div>

        {ticket.status !== 'PAID' && (
          <div className="flex gap-3 pt-6 mt-6 border-t border-[#E6E8EC]">
            <button
              onClick={onClose}
              className="flex-1 bg-white border border-[#E6E8EC] py-2.5 rounded-xl text-sm font-semibold text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827] transition-colors cursor-pointer text-center shadow-sm"
            >
              Tutup
            </button>
            <button
              onClick={handleConfirmPayment}
              disabled={loading}
              className="flex-1 bg-[#2563EB] text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-[#1D4ED8] hover:shadow-md hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:hover:translate-y-0 cursor-pointer text-center flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-white"></div>
              ) : (
                <>
                  <CheckCircleIcon className="h-4 w-4" />
                  Konfirmasi Pembayaran
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </>
  );
}

