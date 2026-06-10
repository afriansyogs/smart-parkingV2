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

export const Topbar = () => {
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname] ?? 'Dashboard';

  return (
    <header className="sticky top-0 z-20 flex min-h-20 shrink-0 items-center justify-between gap-6 border-b border-[#E6E8EC] bg-[#F7F8FB] px-4 sm:px-8">
      <div className="flex min-w-0 items-center gap-4">
        <h1 className="truncate text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">{title}</h1>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <span className="hidden items-center gap-2 rounded-full border border-[#D6E0F2] bg-[#EAF1FF] px-4 py-2 text-sm font-medium text-[#0047C2] sm:inline-flex">
          <span className="h-2 w-2 rounded-full bg-[#10B981]" />
          Live System
        </span>
      </div>
    </header>
  );
};
