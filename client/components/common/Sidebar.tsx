'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useUser } from '@/hooks/useUser';
import { removeAuthToken } from '@/utils/auth';
import { LogOutIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import { useSidebar } from '@/context/SidebarContext';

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
  const { isCollapsed, toggle } = useSidebar();

  const filteredNavItems = NAV_ITEMS.filter(item => {
    if (item.label === 'Users Management' && role !== 'ADMIN') {
      return false;
    }
    return true;
  });

  return (
    <aside 
      className={`h-screen shrink-0 flex flex-col overflow-y-auto border-r border-[#C9D0DC] bg-[#FCFCFD] transition-all duration-300 ease-in-out ${
        isCollapsed ? 'w-[260px] sm:w-[72px]' : 'w-[260px]'
      }`}
    >
      {/* Sidebar Header */}
      <div className={`flex items-center justify-between px-4 pb-8 pt-8 ${isCollapsed ? 'flex-col gap-4' : 'flex-row'}`}>
        <div className="flex items-center gap-2 overflow-hidden">
          <Image 
            width={40} 
            height={40} 
            src="/cr.png" 
            alt="SmartPark Logo" 
            className="shrink-0 transition-transform duration-300 hover:scale-105" 
          />
          {!isCollapsed && (
            <h1 className="text-xl font-bold tracking-tight text-[#0047C2] truncate transition-opacity duration-300">
              SmartPark
            </h1>
          )}
        </div>
        <button 
          onClick={toggle}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6E8EC] bg-white text-[#4B5563] shadow-sm hover:bg-[#F4F6F8] hover:text-[#111827] transition-colors cursor-pointer"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 py-4">
        {filteredNavItems.map((item) => {
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              title={isCollapsed ? item.label : undefined}
              className={`relative flex items-center gap-4 px-6 py-4 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-[#EFF6FF] text-[#0047C2]'
                  : 'text-[#374151] hover:bg-[#F4F6F8] hover:text-[#111827]'
              } ${isCollapsed ? 'justify-center px-0' : ''}`}
            >
              {isActive ? <span className="absolute left-0 top-0 h-full w-1 bg-[#0047C2]" /> : null}
              <span className={`shrink-0 transition-transform duration-200 ${isActive ? 'text-[#0047C2]' : 'text-[#4B5563]'}`}>
                {item.icon}
              </span>
              {!isCollapsed && (
                <span className="truncate transition-opacity duration-200">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>
      {/* Profile & Logout Section */}
      <div className={`px-4 pb-6 transition-all duration-300 ${isCollapsed ? 'pt-2' : 'pt-4'}`}>
        <div className="border-t border-[#E6E8EC] pt-4">
          <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`} title={isCollapsed ? `${username} (${role.toUpperCase()})` : undefined}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E7EEF0] text-sm font-semibold text-[#111827] transition-all hover:ring-2 hover:ring-[#0047C2]/20">
              {initials}
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#111827] truncate">{username}</p>
                <p className="flex items-center gap-1 text-xs text-[#10B981]">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#10B981]" />
                  Online
                </p>
              </div>
            )}
          </div>
          <div className="mt-4">
            {isCollapsed ? (
              <button 
                onClick={handleLogout} 
                title="Logout"
                className="flex h-10 w-full items-center justify-center rounded-lg bg-[#0047C2] text-white hover:bg-white hover:text-[#0047C2] border border-[#0047C2] transition-colors cursor-pointer"
                aria-label="Logout"
              >
                <LogOutIcon className="h-5 w-5" />
              </button>
            ) : (
              <button 
                onClick={handleLogout} 
                className="w-full flex px-4 py-2.5 rounded-lg items-center justify-center text-sm font-medium bg-[#0047C2] border border-[#0047C2] text-white hover:text-[#0047C2] hover:bg-white transition-colors cursor-pointer"
              >
                <LogOutIcon className="h-4 w-4" /> <span className='ps-2'>Logout</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};

