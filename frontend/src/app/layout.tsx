import type { Metadata } from 'next';
import { AdminProvider } from '@/lib/admin-context';
import './globals.css';

export const metadata: Metadata = {
  title: 'Document Storage - ระบบจัดเก็บเอกสารสมาคม',
  description: 'ระบบจัดเก็บเอกสารสำหรับสมาคมต่างๆ',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className="antialiased">
        <AdminProvider>{children}</AdminProvider>
      </body>
    </html>
  );
}
