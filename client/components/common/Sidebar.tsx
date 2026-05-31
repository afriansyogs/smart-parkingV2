'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

//Types

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
}

interface SidebarIconProps {
  children: ReactNode;
}

function SidebarIcon({ children }: SidebarIconProps) {
  return (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
      {children}
    </svg>
  );
}
  icon: React.ReactNode;
}

//Nav Items

const NAV_ITEMS: NavItem[] = [
  {
    href: '/',
    label: 'Dashboard',
    icon: (
      <SidebarIcon>
        <rect x="4" y="4" width="6" height="6" />
        <rect x="14" y="4" width="6" height="6" />
        <rect x="4" y="14" width="6" height="6" />
        <rect x="14" y="14" width="6" height="6" />
      </SidebarIcon>
    ),
  },
  {
    href: '/scan-ticket',
    label: 'Ticket Generator',
    icon: (
      <SidebarIcon>
        <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V7Z" />
        <path d="M9 9h6M9 13h3" />
      </SidebarIcon>
    ),
  },
  {
    href: '/payment',
    label: 'Payment',
    icon: (
      <SidebarIcon>
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <path d="M3 10h18M7 14h4" />
      </SidebarIcon>
    label: 'Overview',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    href: '/parking-slots',
    label: 'Parking Slots',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    ),
  },
  {
    href: '/scan-ticket',
    label: 'Scan Ticket',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
      </svg>
    ),
  },
  {
    href: '/ticket-logs',
    label: 'Parking Logs',
    icon: (
      <SidebarIcon>
        <rect x="5" y="4" width="14" height="16" rx="1.5" />
        <path d="M9 8h6M9 12h6M9 16h4" />
      </SidebarIcon>
    label: 'Ticket Logs',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
  {
    href: '/reports',
    label: 'Reports',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    href: '/users',
    label: 'Users Management',
    icon: (
      <SidebarIcon>
        <path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20" />
        <circle cx="9.5" cy="7.5" r="3.5" />
        <path d="M22 20v-1.5a4 4 0 0 0-3-3.9M16 4.3a3.5 3.5 0 0 1 0 6.4" />
      </SidebarIcon>
    ),
  },
];

export const Sidebar = () => {
  const pathname = usePathname();

  return (
    <aside className="hidden h-screen w-[260px] shrink-0 flex-col overflow-y-auto border-r border-[#C9D0DC] bg-[#FCFCFD] sm:flex">
      <div className="px-6 pb-10 pt-8">
        <h1 className="text-2xl font-bold tracking-tight text-[#0047C2]">SmartPark Pro</h1>
        <p className="mt-1 text-sm text-[#4B5563]">Admin Terminal</p>
      </div>

      <nav className="flex-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;

    label: 'Users',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
  },
  {
    href: '/settings',
    label: 'Settings',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
];

//Sidebar Component

export const Sidebar: React.FC = () => {
  const pathname = usePathname();

  return (
    <aside className="w-[200px] flex-shrink-0 bg-[#FCFCFD] border-r border-[#E6E8EC] flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-5 border-b border-[#E6E8EC]">
        <div className="w-8 h-8 bg-[#2563EB] rounded-lg flex items-center justify-center flex-shrink-0">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff"
            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="10" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            <circle cx="12" cy="16" r="1" fill="#fff" />
          </svg>
        </div>
        <div className="text-[11px] font-bold text-[#1F2937] leading-tight">
          SMART<br />PARKING IOT
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex items-center gap-4 px-6 py-4 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#EFF6FF] text-[#0047C2]'
                  : 'text-[#374151] hover:bg-[#F4F6F8] hover:text-[#111827]'
              }`}
            >
              {isActive ? <span className="absolute left-0 top-0 h-full w-1 bg-[#0047C2]" /> : null}
              <span className={isActive ? 'text-[#0047C2]' : 'text-[#4B5563]'}>{item.icon}</span>
              <span>{item.label}</span>
              className={`flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'bg-[#EFF6FF] text-[#2563EB] font-semibold border-r-2 border-[#2563EB]'
                  : 'text-[#6B7280] hover:bg-[#F4F6F8] hover:text-[#1F2937]'
              }`}
            >
              <span className={isActive ? 'text-[#2563EB]' : 'text-[#9CA3AF]'}>
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-6 pb-7">
        <Link
          href="/scan-ticket"
          className="mb-5 flex items-center justify-center gap-2 rounded-md bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8]"
        >
          <span className="text-lg leading-none">+</span>
          Generate Ticket
        </Link>

        <div className="border-t border-[#E6E8EC] pt-5">
          <Link href="/settings" className="flex items-center gap-3 py-2 text-sm text-[#4B5563] hover:text-[#111827]">
            <SidebarIcon>
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2 2-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2h-2.8v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-2-2 .1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3.7v-2.8h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9L5 8.2l2-2 .1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5V4.9h2.8v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 2 2-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2V14h-.2a1.7 1.7 0 0 0-1.5 1Z" />
            </SidebarIcon>
            Settings
          </Link>
          <a href="#" className="flex items-center gap-3 py-2 text-sm text-[#4B5563] hover:text-[#111827]">
            <SidebarIcon>
              <circle cx="12" cy="12" r="9" />
              <path d="M9.5 9a2.7 2.7 0 1 1 4.5 2c-.9.7-1.5 1.2-1.5 2.4M12 17h.01" />
            </SidebarIcon>
            Support
          </a>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E7EEF0] text-sm font-semibold text-[#111827]">
              AU
            </div>
            <div>
              <p className="text-sm font-medium text-[#111827]">Admin User</p>
              <p className="flex items-center gap-1 text-xs text-[#10B981]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                Online
              </p>
            </div>
      {/* Footer */}
      <div className="p-4 border-t border-[#E6E8EC]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-[#E6E8EC] flex items-center justify-center text-xs font-semibold text-[#6B7280]">
            AP
          </div>
          <div>
            <p className="text-xs font-semibold text-[#1F2937]">Andi P.</p>
            <p className="text-[10px] text-[#6B7280]">Admin</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
};
