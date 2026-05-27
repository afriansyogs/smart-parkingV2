import type { Metadata } from 'next';
import './globals.css';
import { Sidebar } from '@/app/component/common/Sidebar';
import { Topbar } from '@/app/component/common/Topbar';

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