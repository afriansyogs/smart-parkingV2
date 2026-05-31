'use client';

import { useMemo, useState } from 'react';

type LogStatus = 'paid' | 'pending';

interface ParkingLog {
  id: string;
  slot: string;
  entryTime: string;
  exitTime: string;
  duration: string;
  price: string;
  status: LogStatus;
}

interface StatItem {
  label: string;
  value: string;
  sub: string;
  tone: 'blue' | 'red' | 'green';
  icon: 'cash' | 'ticket' | 'parking' | 'check';
}

const LOGS: ParkingLog[] = [
  { id: '#TK-8901', slot: 'A-12', entryTime: '10:30 AM, Oct 24', exitTime: '--', duration: '2h 15m', price: 'Rp22.500', status: 'pending' },
  { id: '#TK-8900', slot: 'B-05', entryTime: '09:15 AM, Oct 24', exitTime: '11:45 AM, Oct 24', duration: '2h 30m', price: 'Rp25.000', status: 'paid' },
  { id: '#TK-8899', slot: 'C-22', entryTime: '08:00 AM, Oct 24', exitTime: '--', duration: '4h 45m', price: 'Rp47.500', status: 'pending' },
  { id: '#TK-8898', slot: 'A-01', entryTime: '07:30 AM, Oct 24', exitTime: '09:30 AM, Oct 24', duration: '2h 00m', price: 'Rp20.000', status: 'paid' },
];

const STATS: StatItem[] = [
  { label: 'Total Revenue', value: 'Rp24.500.000', sub: '+8% from last week', tone: 'blue', icon: 'cash' },
  { label: 'Total Tickets', value: '1,248', sub: 'Issued this month', tone: 'blue', icon: 'ticket' },
  { label: 'Active Parking', value: '84', sub: 'Vehicles currently parked', tone: 'red', icon: 'parking' },
  { label: 'Completed Payments', value: '1,164', sub: 'Transactions completed', tone: 'green', icon: 'check' },
];

function StatIcon({ icon, tone }: { icon: StatItem['icon']; tone: StatItem['tone'] }) {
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
        status === 'paid' ? 'bg-[#D1FAE5] text-[#047857]' : 'bg-[#FEF3C7] text-[#A44D00]'
      }`}
    >
      {status === 'paid' ? 'Paid' : 'Pending'}
    </span>
  );
}

export default function TicketLogsPage() {
  const [query, setQuery] = useState('');
  const filteredLogs = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return LOGS;
    return LOGS.filter((log) => log.id.toLowerCase().includes(normalized) || log.slot.toLowerCase().includes(normalized));
  }, [query]);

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
        {STATS.map((stat) => (
          <article key={stat.label} className="rounded-lg border border-[#E0E4EC] bg-white p-7 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <p className="max-w-[150px] text-base font-medium text-[#374151]">{stat.label}</p>
              <StatIcon icon={stat.icon} tone={stat.tone} />
            </div>
            <p className="mt-7 text-4xl font-bold tracking-tight text-[#111827]">{stat.value}</p>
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
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full bg-transparent text-sm text-[#111827] outline-none placeholder:text-[#6B7280]"
              placeholder="Search Ticket ID..."
            />
          </label>
          <button className="h-12 rounded-md border border-[#E0E4EC] bg-white px-5 text-sm text-[#111827]">All Status</button>
          <button className="inline-flex h-12 items-center gap-3 rounded-md border border-[#E0E4EC] bg-white px-5 text-sm text-[#4B5563]">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3M16 7V3M4 11h16M5 5h14v16H5z" />
            </svg>
            Oct 1 - Oct 31, 2023
          </button>
          <button className="ml-auto inline-flex h-12 items-center gap-2 rounded-md px-3 text-sm font-medium text-[#0047C2]">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
              <path d="M4 6h16M7 12h10M10 18h4" />
            </svg>
            More Filters
          </button>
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
              {filteredLogs.map((log) => (
                <tr key={log.id} className="text-base text-[#111827]">
                  <td className="px-8 py-5 font-medium">{log.id}</td>
                  <td className="px-8 py-5">
                    <span className="rounded-md bg-[#EFF4FF] px-3 py-1 text-sm text-[#111827]">{log.slot}</span>
                  </td>
                  <td className="px-8 py-5 text-[#374151]">{log.entryTime}</td>
                  <td className="px-8 py-5 text-[#374151]">{log.exitTime}</td>
                  <td className="px-8 py-5">{log.duration}</td>
                  <td className="px-8 py-5">{log.price}</td>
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
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-4 border-t border-[#E0E4EC] bg-[#F7F8FB] px-5 py-5 text-sm text-[#4B5563] sm:flex-row sm:items-center sm:justify-between">
          <p>Showing 1 to {filteredLogs.length} of 1,248 entries</p>
          <div className="flex items-center gap-2">
            <button className="rounded-md border border-[#E0E4EC] bg-white px-4 py-2 text-[#9AA3B2]">Prev</button>
            <button className="rounded-md bg-[#0047C2] px-4 py-2 font-semibold text-white">1</button>
            <button className="rounded-md border border-[#E0E4EC] bg-white px-4 py-2 text-[#374151]">2</button>
            <button className="rounded-md border border-[#E0E4EC] bg-white px-4 py-2 text-[#374151]">3</button>
            <span className="px-2">...</span>
            <button className="rounded-md border border-[#E0E4EC] bg-white px-4 py-2 text-[#374151]">Next</button>
          </div>
        </div>
      </article>
    </section>
  );
}
import { useState, useMemo, useCallback } from 'react';
import type { FilterStatus, SummaryStats, TicketLog } from '@/types/ticket-log';
import { DetailDrawer } from './components/DetailDrawer';
import { FilterButton } from './components/FilterButton';
import { LogRow } from './components/LogRow';
import { Pagination } from './components/Pagination';
import { StatCard } from './components/StatCard';

const MOCK_LOGS: TicketLog[] = [
  { id: 'IoT-P453210', vehicleId: 'BH 1234 AB', entryTime: '08:15', exitTime: '11:30', duration: '3j 15m', location: 'Level 2 - B04', totalFee: 45000, paymentStatus: 'paid', date: '31 Jul 2024' },
  { id: 'IoT-P453198', vehicleId: 'DD 5678 CD', entryTime: '07:00', exitTime: '09:45', duration: '2j 45m', location: 'Level 1 - A02', totalFee: 35000, paymentStatus: 'paid', date: '31 Jul 2024' },
  { id: 'IoT-P453185', vehicleId: 'B 9921 EF', entryTime: '09:30', exitTime: '14:00', duration: '4j 30m', location: 'Level 3 - C07', totalFee: 60000, paymentStatus: 'pending', date: '31 Jul 2024' },
  { id: 'IoT-P453172', vehicleId: 'F 1100 GH', entryTime: '06:45', exitTime: '08:15', duration: '1j 30m', location: 'Level 1 - A10', totalFee: 20000, paymentStatus: 'paid', date: '31 Jul 2024' },
  { id: 'IoT-P453160', vehicleId: 'T 3344 IJ', entryTime: '10:00', exitTime: '15:30', duration: '5j 30m', location: 'Level 2 - B11', totalFee: 75000, paymentStatus: 'unpaid', date: '30 Jul 2024' },
  { id: 'IoT-P453148', vehicleId: 'AB 7788 KL', entryTime: '13:15', exitTime: '16:00', duration: '2j 45m', location: 'Level 1 - A05', totalFee: 35000, paymentStatus: 'paid', date: '30 Jul 2024' },
  { id: 'IoT-P453135', vehicleId: 'N 2255 MN', entryTime: '07:30', exitTime: '12:00', duration: '4j 30m', location: 'Level 3 - C01', totalFee: 60000, paymentStatus: 'paid', date: '30 Jul 2024' },
  { id: 'IoT-P453122', vehicleId: 'D 6677 OP', entryTime: '08:00', exitTime: null, duration: 'Aktif', location: 'Level 2 - B08', totalFee: 0, paymentStatus: 'pending', date: '30 Jul 2024' },
  { id: 'IoT-P453109', vehicleId: 'BE 4433 QR', entryTime: '11:00', exitTime: '13:30', duration: '2j 30m', location: 'Level 1 - A07', totalFee: 30000, paymentStatus: 'paid', date: '29 Jul 2024' },
  { id: 'IoT-P453096', vehicleId: 'H 8899 ST', entryTime: '14:00', exitTime: '17:45', duration: '3j 45m', location: 'Level 3 - C12', totalFee: 50000, paymentStatus: 'unpaid', date: '29 Jul 2024' },
  { id: 'IoT-P453083', vehicleId: 'BK 1122 UV', entryTime: '06:30', exitTime: '09:00', duration: '2j 30m', location: 'Level 1 - A01', totalFee: 30000, paymentStatus: 'paid', date: '29 Jul 2024' },
  { id: 'IoT-P453070', vehicleId: 'W 3311 WX', entryTime: '09:00', exitTime: '11:45', duration: '2j 45m', location: 'Level 2 - B03', totalFee: 35000, paymentStatus: 'paid', date: '29 Jul 2024' },
  { id: 'IoT-P453057', vehicleId: 'L 5566 YZ', entryTime: '12:00', exitTime: null, duration: 'Aktif', location: 'Level 3 - C05', totalFee: 0, paymentStatus: 'pending', date: '28 Jul 2024' },
  { id: 'IoT-P453044', vehicleId: 'S 7744 AA', entryTime: '08:45', exitTime: '10:15', duration: '1j 30m', location: 'Level 1 - A09', totalFee: 20000, paymentStatus: 'paid', date: '28 Jul 2024' },
  { id: 'IoT-P453031', vehicleId: 'P 9900 BB', entryTime: '15:00', exitTime: '18:00', duration: '3j', location: 'Level 2 - B06', totalFee: 40000, paymentStatus: 'paid', date: '28 Jul 2024' },
  { id: 'IoT-P453018', vehicleId: 'AG 2200 CC', entryTime: '07:15', exitTime: '13:00', duration: '5j 45m', location: 'Level 3 - C09', totalFee: 80000, paymentStatus: 'paid', date: '27 Jul 2024' },
  { id: 'IoT-P453005', vehicleId: 'BG 4488 DD', entryTime: '10:30', exitTime: '12:00', duration: '1j 30m', location: 'Level 1 - A04', totalFee: 20000, paymentStatus: 'unpaid', date: '27 Jul 2024' },
  { id: 'IoT-P452992', vehicleId: 'PA 6644 EE', entryTime: '13:00', exitTime: '16:30', duration: '3j 30m', location: 'Level 2 - B02', totalFee: 45000, paymentStatus: 'paid', date: '27 Jul 2024' },
  { id: 'IoT-P452979', vehicleId: 'KB 8822 FF', entryTime: '08:00', exitTime: '14:00', duration: '6j', location: 'Level 3 - C03', totalFee: 85000, paymentStatus: 'paid', date: '26 Jul 2024' },
  { id: 'IoT-P452966', vehicleId: 'BA 1166 GG', entryTime: '06:00', exitTime: '07:30', duration: '1j 30m', location: 'Level 1 - A08', totalFee: 20000, paymentStatus: 'paid', date: '26 Jul 2024' },
  { id: 'IoT-P452953', vehicleId: 'Z 3388 HH', entryTime: '09:15', exitTime: '11:00', duration: '1j 45m', location: 'Level 2 - B09', totalFee: 25000, paymentStatus: 'pending', date: '26 Jul 2024' },
  { id: 'IoT-P452940', vehicleId: 'BL 5522 II', entryTime: '11:30', exitTime: '16:00', duration: '4j 30m', location: 'Level 3 - C06', totalFee: 60000, paymentStatus: 'paid', date: '25 Jul 2024' },
  { id: 'IoT-P452927', vehicleId: 'DK 7700 JJ', entryTime: '14:45', exitTime: '17:15', duration: '2j 30m', location: 'Level 1 - A03', totalFee: 30000, paymentStatus: 'paid', date: '25 Jul 2024' },
  { id: 'IoT-P452914', vehicleId: 'G 9944 KK', entryTime: '07:00', exitTime: null, duration: 'Aktif', location: 'Level 2 - B12', totalFee: 0, paymentStatus: 'pending', date: '25 Jul 2024' },
  { id: 'IoT-P452901', vehicleId: 'M 2266 LL', entryTime: '10:00', exitTime: '12:30', duration: '2j 30m', location: 'Level 3 - C02', totalFee: 30000, paymentStatus: 'paid', date: '24 Jul 2024' },
  { id: 'IoT-P452888', vehicleId: 'K 4400 MM', entryTime: '08:30', exitTime: '13:30', duration: '5j', location: 'Level 1 - A06', totalFee: 70000, paymentStatus: 'unpaid', date: '24 Jul 2024' },
  { id: 'IoT-P452875', vehicleId: 'E 6688 NN', entryTime: '12:30', exitTime: '14:00', duration: '1j 30m', location: 'Level 2 - B01', totalFee: 20000, paymentStatus: 'paid', date: '24 Jul 2024' },
  { id: 'IoT-P452862', vehicleId: 'R 8866 OO', entryTime: '06:15', exitTime: '09:45', duration: '3j 30m', location: 'Level 3 - C10', totalFee: 45000, paymentStatus: 'paid', date: '23 Jul 2024' },
];

const PAGE_SIZE = 10;

export default function TicketLogsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<TicketLog | null>(null);

  const filteredLogs = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return MOCK_LOGS.filter((log) => {
      const matchStatus = filterStatus === 'all' || log.paymentStatus === filterStatus;
      const matchQuery =
        !query ||
        log.id.toLowerCase().includes(query) ||
        log.vehicleId.toLowerCase().includes(query) ||
        log.location.toLowerCase().includes(query);
      return matchStatus && matchQuery;
    });
  }, [searchQuery, filterStatus]);

  const totalPages = Math.ceil(filteredLogs.length / PAGE_SIZE);

  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredLogs.slice(start, start + PAGE_SIZE);
  }, [filteredLogs, currentPage]);

  const stats = useMemo<SummaryStats>(() => {
    const paid = MOCK_LOGS.filter((l) => l.paymentStatus === 'paid');
    const pending = MOCK_LOGS.filter((l) => l.paymentStatus === 'pending');
    const revenue = paid.reduce((acc, l) => acc + l.totalFee, 0);
    return {
      totalTickets: MOCK_LOGS.length,
      paidCount: paid.length,
      pendingCount: pending.length,
      totalRevenue: revenue,
    };
  }, []);

  const handleFilterChange = useCallback((status: FilterStatus) => {
    setFilterStatus(status);
    setCurrentPage(1);
    setSelectedLog(null);
  }, []);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
    setSelectedLog(null);
  }, []);

  const handleRowClick = useCallback((log: TicketLog) => {
    setSelectedLog((prev) => (prev?.id === log.id ? null : log));
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F6F8]">
      <header className="bg-white border-b border-[#E6E8EC] px-6 py-5">
        <h1 className="text-2xl font-bold text-[#1F2937]">Ticket Logs</h1>
        <p className="text-[#6B7280] text-sm mt-1">
          Riwayat semua tiket parkir yang telah dipindai dan diproses oleh sistem.
        </p>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-5">
        <div className="grid grid-cols-4 gap-4">
          <StatCard
            label="Total Tiket"
            value={stats.totalTickets.toLocaleString('id-ID')}
            sub="+23 hari ini"
            accentColor="#2563EB"
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
            }
          />
          <StatCard
            label="Lunas"
            value={stats.paidCount.toLocaleString('id-ID')}
            sub={`${((stats.paidCount / stats.totalTickets) * 100).toFixed(1)}% dari total`}
            accentColor="#22C55E"
            valueColor="#16A34A"
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
          <StatCard
            label="Menunggu Pembayaran"
            value={stats.pendingCount.toLocaleString('id-ID')}
            sub={`${((stats.pendingCount / stats.totalTickets) * 100).toFixed(1)}% dari total`}
            accentColor="#F59E0B"
            valueColor="#D97706"
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
          <StatCard
            label="Total Pendapatan"
            value={`Rp ${(stats.totalRevenue / 1_000_000).toFixed(1)} jt`}
            sub="Bulan ini"
            accentColor="#10B981"
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
        </div>

        <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-5">
          <div className="flex items-center gap-3 mb-5 flex-wrap">
            <div className="flex items-center gap-2 bg-[#F4F6F8] rounded-lg px-3 py-2 flex-1 min-w-48">
              <svg className="w-4 h-4 text-[#9CA3AF] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Cari no. tiket, kendaraan, lokasi..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="bg-transparent outline-none text-sm text-[#1F2937] placeholder-[#9CA3AF] w-full"
              />
              {searchQuery && (
                <button onClick={() => handleSearch('')} className="text-[#9CA3AF] hover:text-[#6B7280]">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>

            {(
              [
                { key: 'all' as FilterStatus, label: 'Semua' },
                { key: 'paid' as FilterStatus, label: 'Lunas', dotColor: '#22C55E' },
                { key: 'pending' as FilterStatus, label: 'Menunggu', dotColor: '#F59E0B' },
                { key: 'unpaid' as FilterStatus, label: 'Belum Bayar', dotColor: '#EF4444' },
              ] as Array<{ key: FilterStatus; label: string; dotColor?: string }>
            ).map(({ key, label, dotColor }) => (
              <FilterButton
                key={key}
                label={label}
                dotColor={dotColor}
                isActive={filterStatus === key}
                onClick={() => handleFilterChange(key)}
              />
            ))}

            <button className="flex items-center gap-2 bg-[#2563EB] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#1D4ED8] transition-colors whitespace-nowrap">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Ekspor CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-[#FCFCFD]">
                  {['No. Tiket', 'Kendaraan', 'Waktu Masuk', 'Waktu Keluar', 'Durasi', 'Lokasi', 'Total', 'Status', 'Aksi'].map(
                    (col) => (
                      <th
                        key={col}
                        className="text-left text-xs font-semibold text-[#6B7280] px-3 py-2.5 border-b border-[#E6E8EC] whitespace-nowrap"
                      >
                        {col}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {paginatedLogs.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-12 text-[#6B7280] text-sm">
                      Tidak ada data yang sesuai dengan filter.
                    </td>
                  </tr>
                ) : (
                  paginatedLogs.map((log) => (
                    <LogRow
                      key={log.id}
                      log={log}
                      isSelected={selectedLog?.id === log.id}
                      onClick={() => handleRowClick(log)}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#F4F6F8]">
            <p className="text-xs text-[#6B7280]">
              Menampilkan{' '}
              {filteredLogs.length === 0
                ? '0'
                : `${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(
                    currentPage * PAGE_SIZE,
                    filteredLogs.length
                  )}`}{' '}
              dari {filteredLogs.length} data
            </p>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>

        {selectedLog && (
          <DetailDrawer log={selectedLog} onClose={() => setSelectedLog(null)} />
        )}
      </main>
    </div>
  );
}

