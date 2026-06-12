import type { Metadata } from 'next';
import './globals.css';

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
        {children}
      </body>
    </html>
  );
}