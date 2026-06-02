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
