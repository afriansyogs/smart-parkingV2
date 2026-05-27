'use client';

import React, { useState, useMemo, useCallback } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

type PaymentStatus = 'paid' | 'pending' | 'unpaid';

interface TicketLog {
  id: string;
  vehicleId: string;
  entryTime: string;
  exitTime: string | null;
  duration: string;
  location: string;
  totalFee: number;
  paymentStatus: PaymentStatus;
  date: string;
}

type FilterStatus = 'all' | PaymentStatus;

interface SummaryStats {
  totalTickets: number;
  paidCount: number;
  pendingCount: number;
  totalRevenue: number;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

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

// ─── Main Component ───────────────────────────────────────────────────────────

export default function TicketLogsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<TicketLog | null>(null);

  // ── Derived data ───────────────────────────────────────────────────────────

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

  // ── Handlers ───────────────────────────────────────────────────────────────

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

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#F4F6F8]">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="bg-white border-b border-[#E6E8EC] px-6 py-5">
        <h1 className="text-2xl font-bold text-[#1F2937]">Ticket Logs</h1>
        <p className="text-[#6B7280] text-sm mt-1">
          Riwayat semua tiket parkir yang telah dipindai dan diproses oleh sistem.
        </p>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-5">
        {/* ── Summary Stats ────────────────────────────────────────────────── */}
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

        {/* ── Table Card ───────────────────────────────────────────────────── */}
        <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-5">
          {/* Toolbar */}
          <div className="flex items-center gap-3 mb-5 flex-wrap">
            {/* Search */}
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

            {/* Status filters */}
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

            {/* Export */}
            <button className="flex items-center gap-2 bg-[#2563EB] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#1D4ED8] transition-colors whitespace-nowrap">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Ekspor CSV
            </button>
          </div>

          {/* Table */}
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

          {/* Pagination */}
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

        {/* ── Detail Drawer ─────────────────────────────────────────────────── */}
        {selectedLog && (
          <DetailDrawer log={selectedLog} onClose={() => setSelectedLog(null)} />
        )}
      </main>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string;
  sub: string;
  accentColor: string;
  valueColor?: string;
  icon: React.ReactNode;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, sub, accentColor, valueColor, icon }) => (
  <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-4">
    <div className="flex items-center gap-2 mb-2" style={{ color: accentColor }}>
      {icon}
      <span className="text-xs font-medium text-[#6B7280]">{label}</span>
    </div>
    <div className="text-2xl font-bold" style={{ color: valueColor ?? '#1F2937' }}>
      {value}
    </div>
    <div className="text-xs text-[#6B7280] mt-1">{sub}</div>
  </div>
);

interface FilterButtonProps {
  label: string;
  dotColor?: string;
  isActive: boolean;
  onClick: () => void;
}

const FilterButton: React.FC<FilterButtonProps> = ({ label, dotColor, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-[#EFF6FF] border-[#2563EB] text-[#2563EB]'
        : 'bg-white border-[#E6E8EC] text-[#6B7280] hover:bg-[#F4F6F8]'
    }`}
  >
    {dotColor && (
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ background: dotColor }}
      />
    )}
    {label}
  </button>
);

interface LogRowProps {
  log: TicketLog;
  isSelected: boolean;
  onClick: () => void;
}

const LogRow: React.FC<LogRowProps> = ({ log, isSelected, onClick }) => (
  <tr
    onClick={onClick}
    className={`cursor-pointer border-b border-[#F4F6F8] transition-colors ${
      isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-[#F9FAFB]'
    }`}
  >
    <td className="px-3 py-3">
      <span className="font-mono text-xs font-semibold text-[#2563EB]">{log.id}</span>
    </td>
    <td className="px-3 py-3">
      <span className="font-semibold text-[#1F2937]">{log.vehicleId}</span>
    </td>
    <td className="px-3 py-3">
      <span className="text-xs text-[#6B7280] block">{log.date}</span>
      <span className="font-medium text-[#1F2937]">{log.entryTime}</span>
    </td>
    <td className="px-3 py-3">
      <span className="font-medium text-[#1F2937]">{log.exitTime ?? '—'}</span>
    </td>
    <td className="px-3 py-3">
      <span
        className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
          log.duration === 'Aktif'
            ? 'bg-[#EFF6FF] text-[#2563EB]'
            : 'bg-[#F4F6F8] text-[#1F2937]'
        }`}
      >
        {log.duration}
      </span>
    </td>
    <td className="px-3 py-3 text-[#6B7280] text-xs">{log.location}</td>
    <td className="px-3 py-3">
      <span className="font-semibold text-[#1F2937]">
        {log.totalFee > 0 ? `Rp ${log.totalFee.toLocaleString('id-ID')}` : '—'}
      </span>
    </td>
    <td className="px-3 py-3">
      <StatusBadge status={log.paymentStatus} />
    </td>
    <td className="px-3 py-3">
      <button
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        className="flex items-center gap-1 px-2 py-1 rounded-md border border-[#E6E8EC] bg-white text-[#6B7280] text-xs hover:bg-[#F4F6F8] hover:text-[#1F2937] transition-colors"
      >
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
        Detail
      </button>
    </td>
  </tr>
);

interface StatusBadgeProps {
  status: PaymentStatus;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const config: Record<PaymentStatus, { bg: string; text: string; dot: string; label: string }> = {
    paid: { bg: '#D1FAE5', text: '#065F46', dot: '#22C55E', label: 'Lunas' },
    pending: { bg: '#FEF3C7', text: '#92400E', dot: '#F59E0B', label: 'Menunggu' },
    unpaid: { bg: '#FEE2E2', text: '#991B1B', dot: '#EF4444', label: 'Belum Bayar' },
  };
  const { bg, text, dot, label } = config[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ background: bg, color: text }}
    >
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: dot }} />
      {label}
    </span>
  );
};

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  const pages = Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1);
  return (
    <div className="flex items-center gap-1">
      <PageBtn
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        aria-label="Halaman sebelumnya"
      >
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </PageBtn>
      {pages.map((p) => (
        <PageBtn key={p} isActive={p === currentPage} onClick={() => onPageChange(p)}>
          {p}
        </PageBtn>
      ))}
      <PageBtn
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages || totalPages === 0}
        aria-label="Halaman berikutnya"
      >
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </PageBtn>
    </div>
  );
};

interface PageBtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isActive?: boolean;
  children: React.ReactNode;
}

const PageBtn: React.FC<PageBtnProps> = ({ isActive, children, disabled, ...rest }) => (
  <button
    disabled={disabled}
    className={`w-7 h-7 rounded-md text-xs flex items-center justify-center border transition-colors ${
      isActive
        ? 'bg-[#2563EB] border-[#2563EB] text-white font-semibold'
        : disabled
        ? 'border-[#E6E8EC] text-[#D1D5DB] cursor-not-allowed'
        : 'border-[#E6E8EC] text-[#6B7280] hover:bg-[#F4F6F8] hover:text-[#1F2937]'
    }`}
    {...rest}
  >
    {children}
  </button>
);

interface DetailDrawerProps {
  log: TicketLog;
  onClose: () => void;
}

const DetailDrawer: React.FC<DetailDrawerProps> = ({ log, onClose }) => {
  const statusLabel: Record<PaymentStatus, string> = {
    paid: 'Lunas',
    pending: 'Menunggu Pembayaran',
    unpaid: 'Belum Bayar',
  };

  const fields: Array<{ label: string; value: string }> = [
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
          <button
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E6E8EC] bg-white text-[#6B7280] text-xs hover:bg-[#F4F6F8] transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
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
};