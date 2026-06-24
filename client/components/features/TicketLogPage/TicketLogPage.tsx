'use client';

import { useState } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import { useTickets } from '@/hooks/useTickets';
import { useParkingStats } from '@/hooks/useParkingStats';
import { DetailDrawer } from './components/DetailDrawer';
import type { Ticket } from '@/hooks/useTickets';
import { 
  Banknote, 
  Ticket as TicketIcon, 
  Car, 
  CheckCircle, 
  Search, 
  Eye as EyeIcon, 
  Download,
  Calendar,
  XCircle
} from 'lucide-react';

function StatusPill({ status }: { status: 'PAID' | 'PENDING' }) {
  const isPaid = status === 'PAID';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
        isPaid ? 'bg-[#E6F4EA] text-[#137333]' : 'bg-[#FEF3C7] text-[#92400E]'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${isPaid ? 'bg-[#10B981]' : 'bg-[#F59E0B]'}`} />
      {isPaid ? 'Lunas' : 'Pending'}
    </span>
  );
}

export default function TicketLogsPage() {
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 500);
  
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [skip, setSkip] = useState(0);
  const limit = 10;
  const [statusFilter, setStatusFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const { data, loading, error, refetch } = useTickets(skip, limit, debouncedSearch, statusFilter, startDate, endDate);
  const { data: statsData, loading: statsLoading, refetch: refetchStats } = useParkingStats();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(e.target.value);
    setSkip(0); 
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
    setSkip(0);
  };

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStartDate(e.target.value);
    setSkip(0);
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEndDate(e.target.value);
    setSkip(0);
  };

  const handlePageChange = (newSkip: number) => {
    setSkip(newSkip);
  };

  const totalEntries = data?.total || 0;
  const currentPage = data?.page || 1;
  const totalPages = data?.pages || 1;
  const items = data?.items || [];

  const STATS = [
    { 
      label: 'Total Revenue', 
      value: statsData ? `Rp ${statsData.totalRevenue.toLocaleString('id-ID')}` : 'Rp 0', 
      sub: 'Total pendapatan parkir lunas', 
      icon: <Banknote className="h-6 w-6" />,
      colorClass: 'bg-[#EFF6FF] text-[#2563EB] border border-[#DBEAFE]'
    },
    { 
      label: 'Total Tiket', 
      value: statsData ? statsData.totalTickets.toLocaleString('id-ID') : '0', 
      sub: 'Tiket diterbitkan bulan ini', 
      icon: <TicketIcon className="h-6 w-6" />,
      colorClass: 'bg-[#F5F3FF] text-[#7C3AED] border border-[#EDE9FE]'
    },
    { 
      label: 'Parkir Aktif', 
      value: statsData ? statsData.activeParking.toLocaleString('id-ID') : '0', 
      sub: 'Kendaraan saat ini di area', 
      icon: <Car className="h-6 w-6" />,
      colorClass: 'bg-[#ECFDF5] text-[#10B981] border border-[#D1FAE5]'
    },
    { 
      label: 'Pembayaran Lunas', 
      value: statsData ? statsData.completedPayments.toLocaleString('id-ID') : '0', 
      sub: 'Transaksi diselesaikan', 
      icon: <CheckCircle className="h-6 w-6" />,
      colorClass: 'bg-[#FFFBEB] text-[#D97706] border border-[#FEF3C7]'
    },
  ];

  const renderPagination = () => {
    const pages = [];
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + 4);
    
    if (endPage - startPage < 4) {
      startPage = Math.max(1, endPage - 4);
    }
    
    if (startPage > 1) {
      pages.push(
        <button key="1" onClick={() => handlePageChange(0)} className="h-10 px-3.5 rounded-lg border border-[#E0E4EC] bg-white text-[#374151] hover:bg-[#F4F6F8] font-semibold transition-colors cursor-pointer">1</button>
      );
      if (startPage > 2) {
        pages.push(<span key="dots-start" className="px-1 text-[#6B7280]">...</span>);
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange((i - 1) * limit)}
          className={`h-10 px-3.5 rounded-lg font-semibold cursor-pointer transition-colors ${
            currentPage === i
              ? 'bg-[#2563EB] text-white'
              : 'border border-[#E0E4EC] bg-white text-[#374151] hover:bg-[#F4F6F8]'
          }`}
        >
          {i}
        </button>
      );
    }
    
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(<span key="dots-end" className="px-1 text-[#6B7280]">...</span>);
      }
      pages.push(
        <button key={totalPages} onClick={() => handlePageChange((totalPages - 1) * limit)} className="h-10 px-3.5 rounded-lg border border-[#E0E4EC] bg-white text-[#374151] hover:bg-[#F4F6F8] font-semibold transition-colors cursor-pointer">
          {totalPages}
        </button>
      );
    }

    return pages;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '--';
    const date = new Date(dateString);
    return date.toLocaleString('id-ID', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC'
    });
  };

  return (
    <section className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#111827]">Parking Logs</h1>
          <p className="mt-2 text-base text-[#4B5563]">Review and manage recent parking activity and transactions.</p>
        </div>
        <button className="inline-flex w-fit items-center gap-2 rounded-lg border border-[#E6E8EC] bg-white px-5 py-2.5 text-sm font-semibold text-[#4B5563] shadow-sm transition-colors hover:bg-[#F4F6F8] cursor-pointer">
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {STATS.map((stat) => (
          <article key={stat.label} className="rounded-xl border border-[#E6E8EC] bg-white p-6 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#6B7280]">{stat.label}</span>
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.colorClass}`}>
                {stat.icon}
              </span>
            </div>
            <div className="mt-4">
              {statsLoading ? (
                <div className="h-9 w-32 animate-pulse rounded-lg bg-gray-100"></div>
              ) : (
                <p className="text-2xl font-extrabold tracking-tight text-[#1F2937]">{stat.value}</p>
              )}
              <p className="mt-1 text-xs text-[#6B7280]">
                {stat.sub}
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Table Container */}
      <article className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white shadow-sm">
        {/* Filter Controls */}
        <div className="flex flex-col gap-4 border-b border-[#E6E8EC] p-5 lg:flex-row lg:items-center">
          <label className="flex h-12 min-w-[280px] flex-1 items-center gap-3 rounded-lg border border-[#E6E8EC] bg-white px-4 text-[#6B7280] lg:max-w-[340px] focus-within:border-[#2563EB] transition-colors shadow-sm">
            <Search className="h-4 w-4 text-[#9CA3AF]" />
            <input
              value={searchInput}
              onChange={handleSearchChange}
              className="w-full bg-transparent text-sm text-[#1F2937] outline-none placeholder:text-[#9CA3AF]"
              placeholder="Search Ticket ID..."
            />
          </label>
          <select 
            value={statusFilter}
            onChange={handleStatusChange}
            className="h-12 rounded-lg border border-[#E6E8EC] bg-white px-5 text-sm text-[#1F2937] outline-none shadow-sm cursor-pointer hover:bg-[#F9FAFB] transition-colors"
          >
            <option value="">Semua Status</option>
            <option value="PENDING">Pending (Menunggu)</option>
            <option value="PAID">Paid (Lunas)</option>
          </select>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={handleStartDateChange}
              className="h-12 rounded-lg border border-[#E6E8EC] bg-white px-4 text-sm text-[#1F2937] outline-none shadow-sm cursor-pointer hover:bg-[#F9FAFB] transition-colors"
              aria-label="Start Date"
            />
            <span className="text-[#6B7280] font-medium">-</span>
            <input
              type="date"
              value={endDate}
              onChange={handleEndDateChange}
              className="h-12 rounded-lg border border-[#E6E8EC] bg-white px-4 text-sm text-[#1F2937] outline-none shadow-sm cursor-pointer hover:bg-[#F9FAFB] transition-colors"
              aria-label="End Date"
            />
          </div>
          {(searchInput || statusFilter || startDate || endDate) && (
            <button
              onClick={() => {
                setSearchInput('');
                setStatusFilter('');
                setStartDate('');
                setEndDate('');
                setSkip(0);
              }}
              className="h-12 px-4 flex items-center gap-1 text-sm font-semibold text-[#EF4444] hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
            >
              <XCircle className="h-4 w-4" />
              Reset Filter
            </button>
          )}
        </div>

        {/* Table list */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left">
            <thead className="bg-[#F9FAFB] text-xs font-bold uppercase tracking-wider text-[#4B5563]">
              <tr>
                {['Ticket ID', 'Slot', 'Entry Time', 'Exit Time', 'Duration', 'Price', 'Status', 'Actions'].map((column) => (
                  <th key={column} className="border-b border-[#E6E8EC] px-8 py-4 font-semibold text-[#4B5563]">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E6E8EC] transition-opacity duration-200 ${loading ? 'opacity-55' : ''}`}>
              {loading && !data ? (
                Array.from({ length: limit }).map((_, index) => (
                  <tr key={index} className="animate-pulse bg-white">
                    <td className="px-8 py-5"><div className="h-4 w-24 rounded bg-gray-200"></div></td>
                    <td className="px-8 py-5"><div className="h-6 w-12 rounded bg-gray-200"></div></td>
                    <td className="px-8 py-5"><div className="h-4 w-32 rounded bg-gray-200"></div></td>
                    <td className="px-8 py-5"><div className="h-4 w-32 rounded bg-gray-200"></div></td>
                    <td className="px-8 py-5"><div className="h-4 w-16 rounded bg-gray-200"></div></td>
                    <td className="px-8 py-5"><div className="h-4 w-20 rounded bg-gray-200"></div></td>
                    <td className="px-8 py-5"><div className="h-6 w-16 rounded-full bg-gray-200"></div></td>
                    <td className="px-8 py-5"><div className="h-5 w-5 rounded bg-gray-200"></div></td>
                  </tr>
                ))
              ) : items.length > 0 ? (
                items.map((log) => (
                  <tr key={log.id} className="text-sm text-[#1F2937] hover:bg-[#F9FAFB] transition-colors">
                    <td className="px-8 py-5 font-mono text-xs text-[#1F2937] font-semibold">{log.id}</td>
                    <td className="px-8 py-5">
                      <span className="rounded-md bg-[#EFF6FF] border border-[#DBEAFE] px-2.5 py-1 text-xs font-semibold text-[#1D4ED8]">
                        Slot {log.slot_parking}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-[#4B5563] font-medium">{formatDate(log.entry_time)}</td>
                    <td className="px-8 py-5 text-[#4B5563] font-medium">{formatDate(log.exit_time)}</td>
                    <td className="px-8 py-5 font-semibold text-[#4B5563]">
                      {log.duration_parking ? `${parseFloat(log.duration_parking.toString()).toFixed(1)} jam` : '--'}
                    </td>
                    <td className="px-8 py-5 font-bold text-[#1F2937]">
                      {log.price ? `Rp ${log.price.toLocaleString('id-ID')}` : '--'}
                    </td>
                    <td className="px-8 py-5">
                      <StatusPill status={log.status} />
                    </td>
                    <td className="px-8 py-5">
                      <button 
                        onClick={() => setSelectedTicket(log)}
                        aria-label={`View ${log.id}`} 
                        className="text-[#6B7280] transition-colors hover:text-[#2563EB] cursor-pointer"
                      >
                        <EyeIcon className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-8 py-12 text-center text-[#6B7280] font-medium bg-white">
                    {error || 'Tidak ada data tiket yang ditemukan.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* pagination */}
        <div className="flex flex-col gap-4 border-t border-[#E6E8EC] bg-[#F9FAFB] px-8 py-5 text-sm text-[#4B5563] sm:flex-row sm:items-center sm:justify-between">
          <p>Showing {totalEntries > 0 ? skip + 1 : 0} to {Math.min(skip + limit, totalEntries)} of {totalEntries} entries</p>
          <div className="flex items-center gap-2">
            <button 
              disabled={currentPage === 1 || totalPages === 0}
              onClick={() => handlePageChange(Math.max(0, skip - limit))}
              className="h-10 px-3 rounded-lg border border-[#E0E4EC] bg-white text-[#4B5563] disabled:opacity-50 hover:bg-[#F4F6F8] font-medium transition-colors cursor-pointer"
            >
              Prev
            </button>
            {renderPagination()}
            <button 
              disabled={currentPage === totalPages || totalPages === 0}
              onClick={() => handlePageChange(skip + limit)}
              className="h-10 px-3 rounded-lg border border-[#E0E4EC] bg-white text-[#4B5563] disabled:opacity-50 hover:bg-[#F4F6F8] font-medium transition-colors cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </article>

      {/* Detail Drawer Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-xl overflow-hidden animate-in fade-in duration-200">
            <DetailDrawer
              ticket={selectedTicket}
              onClose={() => setSelectedTicket(null)}
              onPaymentSuccess={() => {
                setSelectedTicket(null);
                refetch();
                refetchStats();
              }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
