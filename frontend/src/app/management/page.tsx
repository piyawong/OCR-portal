'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Settings, ShieldX } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';

export default function ManagementPage() {
  const { isAdmin } = useAdmin();
  const router = useRouter();

  useEffect(() => {
    if (!isAdmin) {
      router.replace('/');
    }
  }, [isAdmin, router]);

  if (!isAdmin) {
    return (
      <main className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <ShieldX className="h-12 w-12 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 mb-4">ไม่มีสิทธิ์เข้าถึงหน้านี้</p>
          <Link href="/" className="text-blue-600 hover:underline text-sm">
            กลับหน้าหลัก
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded bg-gray-700 flex items-center justify-center">
                <Settings className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900 tracking-tight">
                  จัดการข้อมูล
                </h1>
                <p className="text-sm text-gray-500">
                  จัดการระบบทะเบียนมูลนิธิ
                </p>
              </div>
            </div>
            <Link
              href="/"
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              กลับหน้าหลัก
            </Link>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="text-center py-12">
          <Settings className="h-12 w-12 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">
            หน้าจัดการข้อมูล - อยู่ระหว่างพัฒนา
          </p>
        </div>
      </div>
    </main>
  );
}
