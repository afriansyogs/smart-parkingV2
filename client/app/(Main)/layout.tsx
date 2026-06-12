import { Sidebar } from '@/components/common/Sidebar';
import { Topbar } from '@/components/common/Topbar';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen">
      <div className="hidden sm:block fixed left-0 top-0 h-screen z-30">
        <Sidebar />
      </div>

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden sm:ml-[260px]">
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