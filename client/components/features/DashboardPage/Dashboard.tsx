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
    </div>
  );
}
