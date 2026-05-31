'use client';

import { usePathname } from 'next/navigation';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/scan-ticket': 'Ticket Generator',
  '/payment': 'Payment',
  '/ticket-logs': 'Parking Logs',
  '/users': 'Users Management',
  '/settings': 'Settings',
  '/parking-slots': 'Parking Slots',
  '/reports': 'Reports',
};

const TABS = ['Overview', 'Live View', 'Analytics'] as const;

export const Topbar = () => {
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname] ?? 'Dashboard';

  return (
    <header className="sticky top-0 z-20 flex min-h-20 shrink-0 items-center justify-between gap-6 border-b border-[#E6E8EC] bg-[#F7F8FB] px-4 sm:px-8">
      <div className="flex min-w-0 items-center gap-4">
        <h1 className="truncate text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">{title}</h1>
        <span className="hidden items-center gap-2 rounded-full border border-[#D6E0F2] bg-[#EAF1FF] px-4 py-2 text-sm font-medium text-[#0047C2] sm:inline-flex">
          <span className="h-2 w-2 rounded-full bg-[#10B981]" />
          Live System
        </span>
      </div>

      <nav className="hidden h-full items-stretch lg:flex">
        {TABS.map((tab) => {
          const active = tab === 'Overview';

          return (
            <button
              key={tab}
              className={`relative px-7 text-sm font-medium transition-colors ${
                active ? 'text-[#0047C2]' : 'text-[#111827] hover:text-[#0047C2]'
              }`}
            >
              {tab}
              {active ? <span className="absolute bottom-0 left-5 right-5 h-0.5 bg-[#0047C2]" /> : null}
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-2 sm:gap-4">
        <button aria-label="Connection status" className="hidden text-[#111827] transition-colors hover:text-[#0047C2] sm:block">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
            <path d="M6.5 9.5a8 8 0 0 0 0 5M10 11.5a3.5 3.5 0 0 0 0 2M17.5 9.5a8 8 0 0 1 0 5M14 11.5a3.5 3.5 0 0 1 0 2" />
            <circle cx="12" cy="12.5" r="1" fill="currentColor" stroke="none" />
          </svg>
        </button>
        <button aria-label="Notifications" className="relative text-[#111827] transition-colors hover:text-[#0047C2]">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 7h18s-3 0-3-7" />
            <path d="M10 19a2 2 0 0 0 4 0" />
          </svg>
          <span className="absolute -right-0.5 -top-1 h-2 w-2 rounded-full bg-[#EF4444]" />
        </button>
        <button aria-label="User profile" className="text-[#111827] transition-colors hover:text-[#0047C2]">
          <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="9" r="3" />
            <path d="M6.8 18.2a6 6 0 0 1 10.4 0" />
          </svg>
        </button>
      </div>
    </header>
  );
};
