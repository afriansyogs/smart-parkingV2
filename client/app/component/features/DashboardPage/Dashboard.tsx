'use client';

import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  BarController,       // FIX: Tambahkan BarController
  DoughnutController,  // FIX: Tambahkan DoughnutController
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

// Registrasi semua komponen Chart.js yang diperlukan
ChartJS.register(
  CategoryScale, 
  LinearScale, 
  BarElement, 
  ArcElement, 
  Tooltip, 
  Legend,
  BarController,       // FIX: Registrasi BarController
  DoughnutController   // FIX: Registrasi DoughnutController
);

// ─── Types ────────────────────────────────────────────────────────────────────

type SlotStatus = 'available' | 'occupied' | 'reserved';
type PaymentStatus = 'paid' | 'pending' | 'unpaid';

interface ParkingSlot {
  id: string;
  status: SlotStatus;
}

interface RecentTicket {
  id: string;
  vehicleId: string;
  location: string;
  paymentStatus: PaymentStatus;
}

interface IoTStatus {
  activeSensors: number;
  totalSensors: number;
  mqttOnline: boolean;
  avgLatencyMs: number;
  uptimePct: number;
}

interface SummaryStats {
  totalSlots: number;
  availableSlots: number;
  occupiedSlots: number;
  todayRevenue: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const WEEKLY_REVENUE = [1.2, 1.8, 1.5, 2.3, 2.8, 3.1, 2.1];
const WEEKLY_LABELS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const SLOTS_PER_LEVEL = 32;

const RECENT_TICKETS: RecentTicket[] = [
  { id: 'IoT-P453210', vehicleId: 'BH 1234 AB', location: 'Level 2 - B04', paymentStatus: 'pending' },
  { id: 'IoT-P453198', vehicleId: 'DD 5678 CD', location: 'Level 1 - A02', paymentStatus: 'paid' },
  { id: 'IoT-P453185', vehicleId: 'B 9921 EF', location: 'Level 3 - C07', paymentStatus: 'paid' },
  { id: 'IoT-P453172', vehicleId: 'F 1100 GH', location: 'Level 1 - A10', paymentStatus: 'unpaid' },
];

const IOT_STATUS: IoTStatus = {
  activeSensors: 124,
  totalSensors: 128,
  mqttOnline: true,
  avgLatencyMs: 42,
  uptimePct: 99.8,
};

// FIX: Sinkronisasi data total slot (3 lantai x 32 slot = 96 slot)
const SUMMARY_STATS: SummaryStats = {
  totalSlots: 96,
  availableSlots: 36,
  occupiedSlots: 60,
  todayRevenue: 2100000,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function generateSlots(): ParkingSlot[] {
  return Array.from({ length: SLOTS_PER_LEVEL }, (_, i) => {
    const rand = Math.random();
    const status: SlotStatus = rand < 0.65 ? 'occupied' : rand < 0.9 ? 'available' : 'reserved';
    return { id: (i + 1).toString().padStart(2, '0'), status };
  });
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [selectedLevel, setSelectedLevel] = useState<1 | 2 | 3>(1);
  const [slots, setSlots] = useState<ParkingSlot[]>([]); // FIX: Set awal jadi [] untuk menghindari Hydration Mismatch
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    // FIX: Generate slots pertama kali di client-side saja
    setSlots(generateSlots());

    const update = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleString('id-ID', {
          day: 'numeric', month: 'short', year: 'numeric',
          hour: '2-digit', minute: '2-digit',
        })
      );
    };
    update();
    const t = setInterval(update, 60_000);
    return () => clearInterval(t);
  }, []);

  const handleLevelChange = (level: 1 | 2 | 3) => {
    setSelectedLevel(level);
    setSlots(generateSlots());
  };

  const availableCount = slots.filter((s) => s.status === 'available').length;
  const occupiedCount = slots.filter((s) => s.status === 'occupied').length;

  return (
    <div className="min-h-screen bg-[#F4F6F8]">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="bg-white border-b border-[#E6E8EC] px-6 py-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Overview</h1>
          <p className="text-[#6B7280] text-sm mt-1">
            Selamat datang kembali, Andi. Ini ringkasan sistem parkir hari ini.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-2 rounded-full">
          <span className="w-2 h-2 rounded-full bg-[#06B6D4] animate-pulse" />
          <span className="text-xs font-semibold text-[#1D4ED8]">
            Realtime · {currentTime}
          </span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-5">
        {/* ── Summary Stats ────────────────────────────────────────────────── */}
        <div className="grid grid-cols-4 gap-4">
          <StatCard
            label="Total Slot"
            value={SUMMARY_STATS.totalSlots.toString()}
            sub="3 lantai · 8 zona"
            accentColor="#2563EB"
            icon={<ParkingIcon />}
          />
          <StatCard
            label="Tersedia"
            value={SUMMARY_STATS.availableSlots.toString()}
            sub={`${((SUMMARY_STATS.availableSlots / SUMMARY_STATS.totalSlots) * 100).toFixed(1)}% kapasitas`}
            accentColor="#22C55E"
            valueColor="#16A34A"
            trend="up"
            icon={<CheckIcon />}
          />
          <StatCard
            label="Terisi"
            value={SUMMARY_STATS.occupiedSlots.toString()}
            sub={`${((SUMMARY_STATS.occupiedSlots / SUMMARY_STATS.totalSlots) * 100).toFixed(1)}% kapasitas`}
            accentColor="#EF4444"
            valueColor="#DC2626"
            trend="up"
            icon={<CarIcon />}
          />
          <StatCard
            label="Pendapatan Hari Ini"
            value={`Rp ${(SUMMARY_STATS.todayRevenue / 1_000_000).toFixed(1)} jt`}
            sub="+12% vs kemarin"
            accentColor="#10B981"
            trend="up"
            trendColor="#16A34A"
            icon={<RevenueIcon />}
          />
        </div>

        {/* ── Charts Row ───────────────────────────────────────────────────── */}
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2 bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[#1F2937]">Grafik Pendapatan Minggu Ini</h2>
              <span className="text-xs text-[#6B7280]">Satuan: Rp juta</span>
            </div>
            <div className="h-44">
              <Bar
                data={{
                  labels: WEEKLY_LABELS,
                  datasets: [{
                    label: 'Pendapatan',
                    data: WEEKLY_REVENUE,
                    backgroundColor: '#2563EB',
                    borderRadius: 5,
                    borderSkipped: false,
                  }],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      callbacks: {
                        label: (ctx) => `Rp ${(ctx.parsed.y as number).toFixed(1)} jt`,
                      },
                    },
                  },
                  scales: {
                    x: {
                      grid: { display: false },
                      ticks: { color: '#6B7280', font: { size: 11 } },
                    },
                    y: {
                      grid: { color: '#F4F6F8' },
                      border: { display: false },
                      ticks: {
                        color: '#6B7280',
                        font: { size: 11 },
                        callback: (v) => `Rp ${Number(v).toFixed(1)}`,
                      },
                    },
                  },
                }}
              />
            </div>
            <div className="flex gap-4 mt-3">
              <LegendItem color="#2563EB" label="Pendapatan harian" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[#1F2937]">Status Slot</h2>
              <span className="text-xs text-[#6B7280]">Saat ini</span>
            </div>
            <div className="h-44 flex items-center justify-center">
              <Doughnut
                data={{
                  labels: ['Tersedia', 'Terisi'],
                  datasets: [{
                    data: [availableCount, occupiedCount],
                    backgroundColor: ['#22C55E', '#EF4444'],
                    borderWidth: 0,
                    hoverOffset: 4,
                  }],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: '72%',
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      callbacks: {
                        label: (ctx) => `${ctx.label}: ${ctx.parsed} slot`,
                      },
                    },
                  },
                }}
              />
            </div>
            <div className="flex gap-3 justify-center mt-3">
              <LegendItem color="#22C55E" label={`Tersedia ${availableCount}`} />
              <LegendItem color="#EF4444" label={`Terisi ${occupiedCount}`} />
            </div>
          </div>
        </div>

        {/* ── Slot Map + Recent + IoT ──────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-4">
          {/* Slot Map */}
          <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[#1F2937]">Peta Slot Parkir</h2>
              <LevelSelector
                selected={selectedLevel}
                onChange={handleLevelChange}
              />
            </div>
            <div className="grid grid-cols-8 gap-1.5">
              {slots.map((slot) => (
                <SlotCell key={slot.id} slot={slot} />
              ))}
            </div>
            <div className="flex gap-4 mt-3">
              <SlotLegendItem color="#D1FAE5" textColor="#065F46" label="Tersedia" />
              <SlotLegendItem color="#FEE2E2" textColor="#991B1B" label="Terisi" />
              <SlotLegendItem color="#FEF3C7" textColor="#92400E" label="Reservasi" />
            </div>
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-4">
            {/* Recent Tickets */}
            <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-5 flex-1">
              <h2 className="text-sm font-semibold text-[#1F2937] mb-3">Tiket Terbaru</h2>
              <div className="space-y-0">
                {RECENT_TICKETS.map((ticket) => (
                  <RecentTicketRow key={ticket.id} ticket={ticket} />
                ))}
              </div>
            </div>

            {/* IoT Status */}
            <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-5 flex-1">
              <h2 className="text-sm font-semibold text-[#1F2937] mb-3">Status IoT Sensor</h2>
              <IoTStatusCard status={IOT_STATUS} />
            </div>
          </div>
        </div>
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
  trend?: 'up' | 'down';
  trendColor?: string;
  icon: React.ReactNode;
}

const StatCard: React.FC<StatCardProps> = ({
  label, value, sub, accentColor, valueColor, trend, trendColor, icon,
}) => (
  <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-4">
    <div className="flex items-center gap-2 mb-2" style={{ color: accentColor }}>
      {icon}
      <span className="text-xs font-medium text-[#6B7280]">{label}</span>
    </div>
    <div className="text-2xl font-bold" style={{ color: valueColor ?? '#1F2937' }}>
      {value}
    </div>
    <div
      className="text-xs mt-1"
      style={{ color: trendColor ?? '#6B7280' }}
    >
      {trend === 'up' && '↑ '}{trend === 'down' && '↓ '}{sub}
    </div>
  </div>
);

const LegendItem: React.FC<{ color: string; label: string }> = ({ color, label }) => (
  <span className="flex items-center gap-1.5 text-xs text-[#6B7280]">
    <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: color }} />
    {label}
  </span>
);

const SlotLegendItem: React.FC<{ color: string; textColor: string; label: string }> = ({
  color, textColor, label,
}) => (
  <span className="flex items-center gap-1.5 text-xs" style={{ color: textColor }}>
    <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: color }} />
    {label}
  </span>
);

interface LevelSelectorProps {
  selected: 1 | 2 | 3;
  onChange: (level: 1 | 2 | 3) => void;
}

const LevelSelector: React.FC<LevelSelectorProps> = ({ selected, onChange }) => (
  <div className="flex gap-1">
    {([1, 2, 3] as const).map((lvl) => (
      <button
        key={lvl}
        onClick={() => onChange(lvl)}
        className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
          selected === lvl
            ? 'bg-[#2563EB] text-white'
            : 'bg-[#F4F6F8] text-[#6B7280] hover:bg-[#E6E8EC]'
        }`}
      >
        L{lvl}
      </button>
    ))}
  </div>
);

const SlotCell: React.FC<{ slot: ParkingSlot }> = ({ slot }) => {
  const config: Record<SlotStatus, { bg: string; text: string }> = {
    available: { bg: '#D1FAE5', text: '#065F46' },
    occupied: { bg: '#FEE2E2', text: '#991B1B' },
    reserved: { bg: '#FEF3C7', text: '#92400E' },
  };
  const { bg, text } = config[slot.status] || { bg: '#E6E8EC', text: '#6B7280' };
  return (
    <div
      title={`Slot ${slot.id} — ${slot.status}`}
      className="aspect-square rounded-md flex items-center justify-center text-[9px] font-bold cursor-pointer hover:scale-110 transition-transform"
      style={{ background: bg, color: text }}
    >
      {slot.id}
    </div>
  );
};

const RecentTicketRow: React.FC<{ ticket: RecentTicket }> = ({ ticket }) => {
  const badge: Record<PaymentStatus, { bg: string; text: string; label: string }> = {
    paid: { bg: '#D1FAE5', text: '#065F46', label: 'Lunas' },
    pending: { bg: '#FEF3C7', text: '#92400E', label: 'Menunggu' },
    unpaid: { bg: '#FEE2E2', text: '#991B1B', label: 'Belum Bayar' },
  };
  const { bg, text, label } = badge[ticket.paymentStatus];
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-[#F4F6F8] last:border-b-0">
      <div>
        <p className="font-mono text-xs font-semibold text-[#2563EB]">{ticket.id}</p>
        <p className="text-xs font-semibold text-[#1F2937]">{ticket.vehicleId}</p>
        <p className="text-xs text-[#6B7280]">{ticket.location}</p>
      </div>
      <span
        className="text-xs font-semibold px-2 py-1 rounded-full"
        style={{ background: bg, color: text }}
      >
        {label}
      </span>
    </div>
  );
};

const IoTStatusCard: React.FC<{ status: IoTStatus }> = ({ status }) => (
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

// ─── Icon Components ──────────────────────────────────────────────────────────

const ParkingIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <rect x="3" y="11" width="18" height="10" rx="2" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CheckIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

// FIX: Mengganti path SVG Keranjang Belanja menjadi bentuk Mobil (Car) yang benar
const CarIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 18h14M5 18a2 2 0 104 0m-4 0a2 2 0 114 0m6 0h4m-4 0a2 2 0 104 0m-4 0a2 2 0 114 0M4 10h16M4 10L6 5h12l2 5M4 10v5h16v-5" />
  </svg>
);

const RevenueIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);