'use client';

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
