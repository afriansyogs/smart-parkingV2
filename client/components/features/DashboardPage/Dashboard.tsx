'use client';

import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import type { ReactNode } from 'react';
import type { SummaryStats } from '@/types/dashboard';
import { CarIcon, CheckIcon, ClockIcon, ParkingIcon, RevenueIcon } from './components/Icons';
import { StatCard } from './components/StatCard';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

const REVENUE_LABELS = ['8AM', '10AM', '12PM', '2PM', '4PM'];
const REVENUE_DATA = [120, 200, 160, 280, 420];

const SUMMARY_STATS: SummaryStats = {
  totalSlots: 3,
  availableSlots: 2,
  occupiedSlots: 1,
  todayRevenue: 2450,
};

interface ParkingBay {
  id: string;
  status: 'available' | 'occupied';
  description: string;
  duration?: string;
}

interface ActivityLog {
  id: string;
  tone: 'danger' | 'success' | 'neutral';
  title: ReactNode;
  time: string;
}

const PARKING_BAYS: ParkingBay[] = [
  { id: 'A', status: 'available', description: 'Ready for parking' },
  { id: 'B', status: 'occupied', description: 'Vehicle Detected', duration: '01:42:10' },
  { id: 'C', status: 'available', description: 'Ready for parking' },
];

const ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'entry-slot-b',
    tone: 'danger',
    title: (
      <>
        Car entered <span className="font-semibold text-[#111827]">Slot B</span>
      </>
    ),
    time: '2 mins ago',
  },
  {
    id: 'payment-a101',
    tone: 'success',
    title: (
      <>
        Payment completed <span className="font-semibold text-[#0047C2]">#A101</span>
      </>
    ),
    time: '15 mins ago',
  },
  {
    id: 'exit-slot-a',
    tone: 'neutral',
    title: (
      <>
        Car exited <span className="font-semibold text-[#111827]">Slot A</span>
      </>
    ),
    time: '45 mins ago',
  },
];

function ParkingBayCard({ bay }: { bay: ParkingBay }) {
  const isOccupied = bay.status === 'occupied';

  return (
    <article
      className={`relative min-h-[220px] rounded-lg border bg-white p-5 shadow-sm ${
        isOccupied ? 'border-[#E6E8EC] border-t-[#EF4444] border-t-4' : 'border-dashed border-[#D9DEE8]'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className={`text-xl font-semibold ${isOccupied ? 'text-[#111827]' : 'text-[#4B5563]'}`}>
          Slot {bay.id}
        </h3>
        <span
          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold uppercase ${
            isOccupied ? 'bg-[#FEE2E2] text-[#B91C1C]' : 'bg-[#D1FAE5] text-[#065F46]'
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${isOccupied ? 'bg-[#EF4444]' : 'bg-[#10B981]'}`} />
          {isOccupied ? 'Occupied' : 'Available'}
        </span>
      </div>

      <div className="mt-10 flex flex-col items-center justify-center text-center">
        <CarIcon className={`h-14 w-14 ${isOccupied ? 'text-[#111827]' : 'text-[#B7BBC5]'}`} />
        <p className={`mt-5 text-sm font-medium ${isOccupied ? 'text-[#EF4444]' : 'text-[#4B5563]'}`}>
          {bay.description}
        </p>
        {bay.duration ? (
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#4B5563]">
            <ClockIcon className="h-3.5 w-3.5" />
            {bay.duration}
          </p>
        ) : null}
      </div>
    </article>
  );
}

function ActivityIcon({ tone }: { tone: ActivityLog['tone'] }) {
  const className = {
    danger: 'bg-[#FEE2E2] text-[#EF4444]',
    success: 'bg-[#D1FAE5] text-[#10B981]',
    neutral: 'bg-[#E8EEF8] text-[#64748B]',
  }[tone];

  return (
    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${className}`}>
      {tone === 'success' ? <RevenueIcon className="h-4 w-4" /> : <ParkingIcon className="h-4 w-4" />}
    </span>
  );
}

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-8 space-y-9">
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Revenue"
          value={`Rp${(SUMMARY_STATS.todayRevenue * 10000).toLocaleString('id-ID')}`}
          sub="12.5%"
          accentColor="#2563EB"
          trend="up"
          trendColor="#10B981"
          icon={<RevenueIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Active Parking"
          value={SUMMARY_STATS.occupiedSlots.toString()}
          sub="Currently Parked"
          accentColor="#2563EB"
          icon={<ParkingIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Total Cars Today"
          value="142"
          sub="5.2%"
          accentColor="#2563EB"
          trend="up"
          trendColor="#10B981"
          icon={<CarIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Available Slots"
          value={SUMMARY_STATS.availableSlots.toString()}
          sub={`Out of ${SUMMARY_STATS.totalSlots}`}
          accentColor="#22C55E"
          icon={<CheckIcon className="h-5 w-5" />}
        />
      </section>

      <section>
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-5 w-5 items-center justify-center rounded-sm border-2 border-[#0047C2] text-[#0047C2]">
            <ParkingIcon className="h-3.5 w-3.5" />
          </span>
          <h2 className="text-xl font-semibold tracking-wide text-[#111827]">SMART PARKING AREA</h2>
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {PARKING_BAYS.map((bay) => (
            <ParkingBayCard key={bay.id} bay={bay} />
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,2fr)_minmax(320px,0.95fr)]">
        <div>
          <h2 className="mb-5 text-xl font-semibold text-[#111827]">Analytics</h2>
          <div className="rounded-lg border border-[#E6E8EC] bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h3 className="text-sm font-medium text-[#111827]">Revenue Growth</h3>
              <button className="rounded-md border border-[#E6E8EC] bg-[#F7F8FB] px-3 py-1.5 text-xs text-[#4B5563]">
                Today
              </button>
            </div>
            <div className="h-[220px]">
              <Bar
                data={{
                  labels: REVENUE_LABELS,
                  datasets: [
                    {
                      data: REVENUE_DATA,
                      backgroundColor: ['#DBE7FA', '#B8CEF2', '#93B4EB', '#6E9BE6', '#4C83D8'],
                      borderColor: ['#DBE7FA', '#B8CEF2', '#93B4EB', '#6E9BE6', '#0047C2'],
                      borderRadius: 2,
                      borderWidth: 1,
                      barPercentage: 0.42,
                      categoryPercentage: 0.6,
                    },
                  ],
import { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  BarController,
  DoughnutController,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import type { IoTStatus, ParkingSlot, RecentTicket, SlotStatus, SummaryStats } from '@/types/dashboard';
import { CarIcon, CheckIcon, ParkingIcon, RevenueIcon } from './components/Icons';
import { IoTStatusCard } from './components/IoTStatusCard';
import { LegendItem, SlotLegendItem } from './components/LegendItem';
import { LevelSelector } from './components/LevelSelector';
import { RecentTicketRow } from './components/RecentTicketRow';
import { SlotCell } from './components/SlotCell';
import { StatCard } from './components/StatCard';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  BarController,
  DoughnutController,
);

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

const SUMMARY_STATS: SummaryStats = {
  totalSlots: 96,
  availableSlots: 36,
  occupiedSlots: 60,
  todayRevenue: 2100000,
};

function generateSlots(): ParkingSlot[] {
  return Array.from({ length: SLOTS_PER_LEVEL }, (_, i) => {
    const rand = Math.random();
    const status: SlotStatus = rand < 0.65 ? 'occupied' : rand < 0.9 ? 'available' : 'reserved';
    return { id: (i + 1).toString().padStart(2, '0'), status };
  });
}

export default function DashboardPage() {
  const [selectedLevel, setSelectedLevel] = useState<1 | 2 | 3>(1);
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [currentTime, setCurrentTime] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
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
                        label: (ctx) => {
                          const y = ctx.parsed?.y ?? 0;
                          return `Rp${(y * 1000).toLocaleString('id-ID')}`;
                        },
                        label: (ctx) => `Rp ${(ctx.parsed.y as number).toFixed(1)} jt`,
                      },
                    },
                  },
                  scales: {
                    x: {
                      border: { color: '#E6E8EC' },
                      grid: { display: false },
                      ticks: { color: '#4B5563', font: { size: 12 } },
                    },
                    y: {
                      beginAtZero: true,
                      border: { color: '#E6E8EC' },
                      grid: { display: false },
                      ticks: { display: false },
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
          </div>
        </div>

        <div>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-[#111827]">Activity Feed</h2>
            <span className="h-2 w-2 rounded-full bg-[#10B981]" />
          </div>
          <div className="overflow-hidden rounded-lg border border-[#E6E8EC] bg-white shadow-sm">
            <div className="border-b border-[#E6E8EC] px-5 py-4 text-xs font-medium uppercase text-[#4B5563]">
              Recent Logs
            </div>
            <div className="divide-y divide-[#EEF0F4]">
              {ACTIVITY_LOGS.map((log) => (
                <div key={log.id} className="flex items-center gap-4 px-5 py-5">
                  <ActivityIcon tone={log.tone} />
                  <div>
                    <p className="text-sm text-[#111827]">{log.title}</p>
                    <p className="mt-0.5 text-xs text-[#4B5563]">{log.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <a
              href="/ticket-logs"
              className="block border-t border-[#E6E8EC] px-5 py-4 text-center text-sm font-medium text-[#0047C2] hover:bg-[#F7F8FB]"
            >
              View All Logs
            </a>
          </div>
        </div>
      </section>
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
              {mounted ? (
                <>
                  <LegendItem color="#22C55E" label={`Tersedia ${availableCount}`} />
                  <LegendItem color="#EF4444" label={`Terisi ${occupiedCount}`} />
                </>
              ) : (
                <>
                  <LegendItem color="#22C55E" label="Tersedia" />
                  <LegendItem color="#EF4444" label="Terisi" />
                </>
              )}
            </div>
          </div>
        </div>

                <div className="grid grid-cols-2 gap-4">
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

                    <div className="flex flex-col gap-4">
                        <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-5 flex-1">
              <h2 className="text-sm font-semibold text-[#1F2937] mb-3">Tiket Terbaru</h2>
              <div className="space-y-0">
                {RECENT_TICKETS.map((ticket) => (
                  <RecentTicketRow key={ticket.id} ticket={ticket} />
                ))}
              </div>
            </div>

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
