'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useUser } from '@/hooks/useUser';
import { removeAuthToken } from '@/utils/auth';
import { LogOutIcon } from 'lucide-react';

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

const handleLogout = () => {
  removeAuthToken();
  window.location.href = '/login';
};

export const Sidebar = () => {
  const pathname = usePathname();
  const { username, initials, role } = useUser();

  const filteredNavItems = NAV_ITEMS.filter(item => {
    if (item.label === 'Users Management' && role !== 'ADMIN') {
      return false;
    }
    return true;
  });

  return (
    <aside className="hidden h-screen w-[260px] shrink-0 flex-col overflow-y-auto border-r border-[#C9D0DC] bg-[#FCFCFD] sm:flex">
      <div className="px-6 pb-10 pt-8">
        <h1 className="text-2xl font-bold tracking-tight text-[#0047C2]">SmartPark Pro</h1>
        <p className="mt-1 text-sm text-[#4B5563] capitalize">{role} Terminal</p>
      </div>

      <nav className="flex-1">
        {filteredNavItems.map((item) => {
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
            </Link>
          );
        })}
      </nav>

      <div className="px-6 pb-7">
        <div className="border-t border-[#E6E8EC] pt-5">
          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E7EEF0] text-sm font-semibold text-[#111827]">
              {initials}
              {initials}
            </div>
            <div>
              <p className="text-sm font-medium text-[#111827]">{username}</p>
              <p className="text-sm font-medium text-[#111827]">{username}</p>
              <p className="flex items-center gap-1 text-xs text-[#10B981]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                Online
              </p>
            </div>
          </div>
          <div className="mt-5 flex items-center gap-3">
            <button onClick={handleLogout} className="w-full flex px-4 py-2 rounded-md items-center justify-center text-sm font-medium bg-[#0047C2] border border-[#0047C2] text-white hover:text-[#0047C2] hover:bg-white transition-colors cursor-pointer">
              <LogOutIcon className="h-5 w-5" /> <span className='ps-2'>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
