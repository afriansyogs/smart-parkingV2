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
import { CarIcon, CheckIcon, ClockIcon, ParkingIcon, RevenueIcon } from './components/Icons';
import { StatCard } from './components/StatCard';
import { useDashboardWebSocket } from '@/hooks/useDashboardWebSocket';
import { useAnalytics } from '@/hooks/useAnalytics';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

interface ParkingBay {
  id: string;
  status: 'available' | 'occupied' | 'disconnected';
  description: string;
  duration?: string;
}

interface ActivityLog {
  id: string;
  tone: 'danger' | 'success' | 'neutral';
  title: ReactNode;
  time: string;
}

function ParkingBayCard({ bay }: { bay: ParkingBay }) {
  const isOccupied = bay.status === 'occupied';
  const isDisconnected = bay.status === 'disconnected';

  let borderStyle = 'border-dashed border-[#D9DEE8]';
  if (isOccupied) {
    borderStyle = 'border-[#E6E8EC] border-t-[#EF4444] border-t-4';
  } else if (isDisconnected) {
    borderStyle = 'border-[#E6E8EC] border-t-[#F59E0B] border-t-4';
  }

  return (
    <article
      className={`relative min-h-[220px] rounded-lg border bg-white p-5 shadow-sm ${borderStyle}`}
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className={`text-xl font-semibold ${isOccupied ? 'text-[#111827]' : isDisconnected ? 'text-[#9CA3AF]' : 'text-[#4B5563]'}`}>
          Slot {bay.id}
        </h3>
        <span
          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold uppercase ${
            isOccupied
              ? 'bg-[#FEE2E2] text-[#B91C1C]'
              : isDisconnected
              ? 'bg-[#FEF3C7] text-[#D97706]'
              : 'bg-[#D1FAE5] text-[#065F46]'
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${isOccupied ? 'bg-[#EF4444]' : isDisconnected ? 'bg-[#F59E0B]' : 'bg-[#10B981]'}`} />
          {isOccupied ? 'Occupied' : isDisconnected ? 'No Sensor' : 'Available'}
        </span>
      </div>

      <div className="mt-10 flex flex-col items-center justify-center text-center">
        <CarIcon className={`h-14 w-14 ${isOccupied ? 'text-[#111827]' : isDisconnected ? 'text-[#D1D5DB]' : 'text-[#B7BBC5]'}`} />
        <p className={`mt-5 text-sm font-medium ${isOccupied ? 'text-[#EF4444]' : isDisconnected ? 'text-[#F59E0B]' : 'text-[#4B5563]'}`}>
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
  const { data: wsData, isConnected } = useDashboardWebSocket();
  const { data: analyticsData, isLoading: analyticsLoading, refetch: refetchAnalytics } = useAnalytics();

  // Map WebSocket data
  const totalRevenue = wsData?.totalRevenue ?? 0;
  const activeParking = wsData?.activeParking ?? 0;
  const totalCar = wsData?.totalCar ?? 0;
  const availableSlots = wsData?.availableSlot ?? 100;

  const STATIC_SLOTS = ['1', '2', '3'];
  const parkingBays: ParkingBay[] = STATIC_SLOTS.map((slotId) => {
    if (wsData && wsData.hardware_connected === false) {
      return {
        id: slotId,
        status: 'disconnected',
        description: 'Not Connected to IoT',
      };
    }

    // Backend only returns occupied slots
    const occupiedSlot = wsData?.smartParkingArea.find(s => s.slot_parking === slotId);
    
    if (occupiedSlot) {
      return {
        id: slotId,
        status: 'occupied',
        description: 'Vehicle Detected',
      };
    }
    return {
      id: slotId,
      status: 'available',
      description: 'Ready for parking',
    };
  });

  const activityLogs: ActivityLog[] = (wsData?.recentLog ?? []).map(log => {
    const isSuccess = log.status === 'PAID';
    return {
      id: log.ticket_id,
      tone: isSuccess ? 'success' : 'neutral',
      title: (
        <>
          {isSuccess ? 'Payment completed ' : 'Car logged '}
          <span className={`font-semibold ${isSuccess ? 'text-[#0047C2]' : 'text-[#111827]'}`}>
            {isSuccess ? `#${log.ticket_id.slice(0, 4)}` : `Slot ${log.slot_parking}`}
          </span>
        </>
      ),
      time: new Date(log.entry_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  });

  // Map Analytics data
  const revenueLabels = analyticsData.map(d => {
    const date = new Date(d.date);
    return date.toLocaleDateString([], { weekday: 'short', day: 'numeric' });
  });
  
  const revenueValues = analyticsData.map(d => d.total_revenue);

  return (
    <div className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-8 space-y-9">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#111827] hidden">Dashboard</h1>
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${isConnected ? 'bg-[#10B981]' : 'bg-[#EF4444]'}`}></span>
          <span className="text-sm font-medium text-[#4B5563]">
            {isConnected ? 'Live Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Revenue"
          value={`Rp${totalRevenue.toLocaleString('id-ID')}`}
          sub="Today"
          accentColor="#2563EB"
          trend="up"
          trendColor="#10B981"
          icon={<RevenueIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Active Parking"
          value={activeParking.toString()}
          sub="Currently Parked"
          accentColor="#2563EB"
          icon={<ParkingIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Total Cars Today"
          value={totalCar.toString()}
          sub="Today"
          accentColor="#2563EB"
          icon={<CarIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Available Slots"
          value={availableSlots.toString()}
          sub="Free spots"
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
          {parkingBays.map((bay) => (
            <ParkingBayCard key={bay.id} bay={bay} />
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,2fr)_minmax(320px,0.95fr)]">
        <div>
          <h2 className="mb-5 text-xl font-semibold text-[#111827]">Analytics</h2>
          <div className="rounded-lg border border-[#E6E8EC] bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h3 className="text-sm font-medium text-[#111827]">7-Day Revenue</h3>
              <button 
                onClick={refetchAnalytics}
                className="rounded-md border border-[#E6E8EC] bg-[#F7F8FB] px-3 py-1.5 text-xs text-[#4B5563] hover:bg-[#E6E8EC] transition-colors"
              >
                {analyticsLoading ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>
            <div className="h-[220px]">
              <Bar
                data={{
                  labels: revenueLabels.length > 0 ? revenueLabels : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                  datasets: [
                    {
                      data: revenueValues.length > 0 ? revenueValues : [0, 0, 0, 0, 0, 0, 0],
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
                          return `Rp${y.toLocaleString('id-ID')}`;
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
              {activityLogs.length > 0 ? activityLogs.map((log) => (
                <div key={log.id} className="flex items-center gap-4 px-5 py-5">
                  <ActivityIcon tone={log.tone} />
                  <div>
                    <p className="text-sm text-[#111827]">{log.title}</p>
                    <p className="mt-0.5 text-xs text-[#4B5563]">{log.time}</p>
                  </div>
                </div>
              )) : (
                <div className="px-5 py-5 text-sm text-[#4B5563] text-center">No recent activity</div>
              )}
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
