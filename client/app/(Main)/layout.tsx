'use client';

import { SidebarProvider, useSidebar } from '@/context/SidebarContext';
import { Sidebar } from '@/components/common/Sidebar';
import { Topbar } from '@/components/common/Topbar';

function LayoutContent({ children }: { children: React.ReactNode }) {
  const { isCollapsed, setIsCollapsed } = useSidebar();

  return (
    <div className="flex h-screen bg-[#F4F6F8]">
      {!isCollapsed && (
        <div 
          className="fixed inset-0 z-20 bg-black/40 transition-opacity sm:hidden"
          onClick={() => setIsCollapsed(true)}
        />
      )}
      <div
        className={`fixed left-0 top-0 h-screen z-30 transition-all duration-300 ease-in-out ${
          isCollapsed 
            ? '-translate-x-full sm:translate-x-0 w-[260px] sm:w-[72px]' 
            : 'translate-x-0 w-[260px]'
        }`}
      >
        <Sidebar />
      </div>

      {/* Main content wrapper*/}
      <div
        className={`flex flex-col flex-1 min-w-0 overflow-hidden transition-all duration-300 ease-in-out ${
          isCollapsed ? 'ml-0 sm:ml-[72px]' : 'ml-0 sm:ml-[260px]'
        }`}
      >
        <Topbar />

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full px-4 py-7 sm:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <LayoutContent>{children}</LayoutContent>
    </SidebarProvider>
  );
}