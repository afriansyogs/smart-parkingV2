'use client';

import { useState } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import { useTickets } from '@/hooks/useTickets';
import { useParkingStats } from '@/hooks/useParkingStats';

type LogStatus = 'PAID' | 'PENDING';

function StatIcon({ icon, tone }: { icon: 'cash' | 'ticket' | 'parking' | 'check'; tone: 'blue' | 'red' | 'green' }) {
  const toneClass = tone === 'green' ? 'bg-[#D1FAE5] text-[#065F46]' : tone === 'red' ? 'bg-[#EAF1FF] text-[#EF4444]' : 'bg-[#EAF1FF] text-[#0047C2]';

  return (
    <span className={`flex h-14 w-14 items-center justify-center rounded-lg ${toneClass}`}>
      {icon === 'cash' ? (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24">
          <rect x="3" y="6" width="18" height="12" rx="2" />
          <circle cx="12" cy="12" r="3" />
          <path d="M7 10h.01M17 14h.01" />
        </svg>
      ) : null}
      {icon === 'ticket' ? (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24">
          <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V7Z" />
          <path d="M9 9h6M9 13h6" />
        </svg>
      ) : null}
      {icon === 'parking' ? (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.4} viewBox="0 0 24 24">
          <path d="M8 20V4h7a5 5 0 0 1 0 10h-4v6H8Z" />
        </svg>
      ) : null}
      {icon === 'check' ? (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path d="m8.5 12.3 2.3 2.3 4.8-5" />
        </svg>
      ) : null}
    </span>
  );
}

function StatusPill({ status }: { status: LogStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${
        status === 'PAID' ? 'bg-[#D1FAE5] text-[#047857]' : 'bg-[#FEF3C7] text-[#A44D00]'
      }`}
    >
      {status === 'PAID' ? 'Paid' : 'Pending'}
    </span>
  );
}

export default function TicketLogsPage() {
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 500);
  
  const [skip, setSkip] = useState(0);
  const limit = 10;
  const [statusFilter, setStatusFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const { data, loading, error } = useTickets(skip, limit, debouncedSearch, statusFilter, startDate, endDate);
  const { data: statsData, loading: statsLoading } = useParkingStats();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(e.target.value);
    setSkip(0); // Reset pagination on new search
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
    { label: 'Total Revenue', value: statsData ? `Rp${statsData.totalRevenue.toLocaleString('id-ID')}` : 'Rp0', sub: 'Realtime total', tone: 'blue' as const, icon: 'cash' as const },
    { label: 'Total Tickets', value: statsData ? statsData.totalTickets.toLocaleString() : '0', sub: 'Issued this month', tone: 'blue' as const, icon: 'ticket' as const },
    { label: 'Active Parking', value: statsData ? statsData.activeParking.toLocaleString() : '0', sub: 'Vehicles currently parked', tone: 'red' as const, icon: 'parking' as const },
    { label: 'Completed Payments', value: statsData ? statsData.completedPayments.toLocaleString() : '0', sub: 'Transactions completed', tone: 'green' as const, icon: 'check' as const },
  ];

  const renderPagination = () => {
    const pages = [];
    
    // Show max 5 pages, centered around current
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + 4);
    
    if (endPage - startPage < 4) {
      startPage = Math.max(1, endPage - 4);
    }
    
    if (startPage > 1) {
      pages.push(
        <button key="1" onClick={() => handlePageChange(0)} className="rounded-md border border-[#E0E4EC] bg-white px-4 py-2 text-[#374151]">1</button>
      );
      if (startPage > 2) {
        pages.push(<span key="dots-start" className="px-2">...</span>);
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange((i - 1) * limit)}
          className={`rounded-md px-4 py-2 ${
            currentPage === i
              ? 'bg-[#0047C2] font-semibold text-white'
              : 'border border-[#E0E4EC] bg-white text-[#374151]'
          }`}
        >
          {i}
        </button>
      );
    }
    
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(<span key="dots-end" className="px-2">...</span>);
      }
      pages.push(
        <button key={totalPages} onClick={() => handlePageChange((totalPages - 1) * limit)} className="rounded-md border border-[#E0E4EC] bg-white px-4 py-2 text-[#374151]">
          {totalPages}
        </button>
      );
    }

    return pages;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '--';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <section className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#111827]">Parking Logs</h1>
          <p className="mt-2 text-base text-[#4B5563]">Review and manage recent parking activity and transactions.</p>
        </div>
        <button className="inline-flex w-fit items-center gap-2 rounded-md border border-[#AFC4FF] bg-white px-6 py-3 text-sm font-medium text-[#0047C2] transition-colors hover:bg-[#EFF6FF]">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
            <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
          </svg>
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {STATS.map((stat, idx) => (
          <article key={stat.label} className="rounded-lg border border-[#E0E4EC] bg-white p-7 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <p className="max-w-[150px] text-base font-medium text-[#374151]">{stat.label}</p>
              <StatIcon icon={stat.icon} tone={stat.tone} />
            </div>
            {statsLoading ? (
              <div className="mt-7 h-10 w-32 animate-pulse rounded bg-gray-200"></div>
            ) : (
              <p className="mt-7 text-4xl font-bold tracking-tight text-[#111827]">{stat.value}</p>
            )}
            <p className={`mt-2 text-sm ${stat.sub.startsWith('+') ? 'text-[#10B981]' : 'text-[#4B5563]'}`}>
              {stat.sub}
            </p>
          </article>
        ))}
      </div>

      <article className="overflow-hidden rounded-lg border border-[#E0E4EC] bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-[#E0E4EC] p-5 lg:flex-row lg:items-center">
          <label className="flex h-12 min-w-[280px] flex-1 items-center gap-3 rounded-md border border-[#E0E4EC] bg-white px-4 text-[#6B7280] lg:max-w-[340px]">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
              <path d="m21 21-5.5-5.5M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" />
            </svg>
            <input
              value={searchInput}
              onChange={handleSearchChange}
              className="w-full bg-transparent text-sm text-[#111827] outline-none placeholder:text-[#6B7280]"
              placeholder="Search Ticket ID..."
            />
          </label>
          <select 
            value={statusFilter}
            onChange={handleStatusChange}
            className="h-12 rounded-md border border-[#E0E4EC] bg-white px-5 text-sm text-[#111827] outline-none"
          >
            <option value="">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="PAID">Paid</option>
          </select>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={handleStartDateChange}
              className="h-12 rounded-md border border-[#E0E4EC] bg-white px-4 text-sm text-[#111827] outline-none"
              aria-label="Start Date"
            />
            <span className="text-[#6B7280]">-</span>
            <input
              type="date"
              value={endDate}
              onChange={handleEndDateChange}
              className="h-12 rounded-md border border-[#E0E4EC] bg-white px-4 text-sm text-[#111827] outline-none"
              aria-label="End Date"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left">
            <thead className="bg-[#F7F8FB] text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
              <tr>
                {['Ticket ID', 'Slot', 'Entry Time', 'Exit Time', 'Duration', 'Price', 'Status', 'Actions'].map((column) => (
                  <th key={column} className="border-b border-[#E0E4EC] px-8 py-5">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E4EC]">
              {loading ? (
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
                  <tr key={log.id} className="text-base text-[#111827]">
                    <td className="px-8 py-5 font-medium">{log.id}</td>
                    <td className="px-8 py-5">
                      <span className="rounded-md bg-[#EFF4FF] px-3 py-1 text-sm text-[#111827]">{log.slot_parking}</span>
                    </td>
                    <td className="px-8 py-5 text-[#374151]">{formatDate(log.entry_time)}</td>
                    <td className="px-8 py-5 text-[#374151]">{formatDate(log.exit_time)}</td>
                    <td className="px-8 py-5">{log.duration_parking ? `${log.duration_parking}m` : '--'}</td>
                    <td className="px-8 py-5">{log.price ? `Rp${log.price.toLocaleString('id-ID')}` : '--'}</td>
                    <td className="px-8 py-5">
                      <StatusPill status={log.status} />
                    </td>
                    <td className="px-8 py-5">
                      <button aria-label={`View ${log.id}`} className="text-[#4B5563] transition-colors hover:text-[#0047C2]">
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
                          <path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                          <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-8 py-10 text-center text-gray-500">
                    {error || 'No tickets found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-4 border-t border-[#E0E4EC] bg-[#F7F8FB] px-5 py-5 text-sm text-[#4B5563] sm:flex-row sm:items-center sm:justify-between">
          <p>Showing {totalEntries > 0 ? skip + 1 : 0} to {Math.min(skip + limit, totalEntries)} of {totalEntries} entries</p>
          <div className="flex items-center gap-2">
            <button 
              disabled={currentPage === 1 || totalPages === 0}
              onClick={() => handlePageChange(Math.max(0, skip - limit))}
              className="rounded-md border border-[#E0E4EC] bg-white px-4 py-2 text-[#9AA3B2] disabled:opacity-50"
            >
              Prev
            </button>
            {renderPagination()}
            <button 
              disabled={currentPage === totalPages || totalPages === 0}
              onClick={() => handlePageChange(skip + limit)}
              className="rounded-md border border-[#E0E4EC] bg-white px-4 py-2 text-[#374151] disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </article>
    </section>
  );
}
