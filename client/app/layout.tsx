import type { Metadata } from 'next';
import './globals.css';
import { Sidebar } from '@/components/common/Sidebar';
import { Topbar } from '@/components/common/Topbar';

export const metadata: Metadata = {
  title: 'Smart Parking IoT',
  description: 'Sistem manajemen parkir berbasis IoT',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="bg-[#F4F6F8] antialiased overflow-hidden">
        <div className="flex h-screen">
          <div className="hidden sm:block fixed left-0 top-0 h-screen z-30">
            <Sidebar />
          </div>
          
          <div className="flex flex-col flex-1 min-w-0 overflow-hidden sm:ml-[260px]">
            <Topbar />
            
            <main className="flex-1 overflow-y-auto">
              <div className="mx-auto w-full max-w-[1280px] px-4 py-7 sm:px-8">
                {children}
              </div>
      <body className="bg-[#F4F6F8] antialiased">
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex flex-col flex-1 min-w-0">
            <Topbar />
            <main className="flex-1 overflow-y-auto">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}