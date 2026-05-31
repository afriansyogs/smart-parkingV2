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
import React from 'react';

export const Topbar: React.FC = () => {
  return (
    <header className="bg-white border-b border-[#E6E8EC] px-6 py-2.5 flex items-center justify-end gap-3 flex-shrink-0">
      {/* Notification */}
      <button
        aria-label="Notifikasi"
        className="relative w-8 h-8 rounded-lg border border-[#E6E8EC] flex items-center justify-center hover:bg-[#F4F6F8] transition-colors"
      >
        <svg className="w-4 h-4 text-[#6B7280]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        <span className="absolute top-1 right-1 w-2 h-2 bg-[#EF4444] rounded-full" />
      </button>

      {/* Divider */}
      <div className="w-px h-5 bg-[#E6E8EC]" />

      {/* User */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-full bg-[#E6E8EC] flex items-center justify-center text-xs font-semibold text-[#6B7280]">
          AP
        </div>
        <span className="text-sm font-medium text-[#1F2937]">Andi P.</span>
      </div>
    </header>
  );
};
