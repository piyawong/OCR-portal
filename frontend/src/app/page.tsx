'use client';

import { useState, useEffect, useCallback } from 'react';
import { Search, FileText, ChevronRight, Building2, Users, Settings, Image, Filter, XCircle } from 'lucide-react';
import Link from 'next/link';
import { getOrganizations, getOrganizationLogoUrl, type Organization } from '@/lib/api';

export default function Home() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [showCancelled, setShowCancelled] = useState(false);

  const fetchData = useCallback(async (search?: string, type?: string, isCancelled?: boolean) => {
    try {
      setLoading(true);
      const data = await getOrganizations({
        search: search || undefined,
        type: type || undefined,
        isCancelled: isCancelled || undefined,
      });

      // Sort by number in [brackets] if exists, otherwise alphabetically
      const sorted = data.sort((a, b) => {
        // Extract number from [number] pattern
        const getNumber = (name: string): number | null => {
          const match = name.match(/^\[(\d+)\]/);
          return match ? parseInt(match[1], 10) : null;
        };

        const numA = getNumber(a.name);
        const numB = getNumber(b.name);

        // If both have numbers, sort by number
        if (numA !== null && numB !== null) {
          if (numA !== numB) return numA - numB;
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        }

        // If only one has number, that one comes first
        if (numA !== null) return -1;
        if (numB !== null) return 1;

        // If neither has number, sort alphabetically
        const nameCompare = a.name.localeCompare(b.name, 'th');
        if (nameCompare !== 0) return nameCompare;

        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      });

      setOrganizations(sorted);
    } catch {
      setOrganizations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData(query, typeFilter, showCancelled ? true : undefined);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, typeFilter, showCancelled, fetchData]);

  const clearFilters = () => {
    setQuery('');
    setTypeFilter('');
    setShowCancelled(false);
  };

  const hasFilters = query || typeFilter || showCancelled;

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded bg-blue-900 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900 tracking-tight">
                  ระบบทะเบียนองค์กร
                </h1>
                <p className="text-sm text-gray-500">
                  ค้นหาข้อมูลมูลนิธิและสมาคม
                </p>
              </div>
            </div>
            <Link
              href="/organizations/manage"
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <Settings className="h-4 w-4" />
              จัดการข้อมูล
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Search */}
        <div className="mb-6">
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
            ค้นหาองค์กร
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              id="search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="พิมพ์ชื่อองค์กร..."
              className="w-full h-11 pl-10 pr-4 rounded-md border border-gray-300 bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <span className="text-sm text-gray-500">ประเภท:</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setTypeFilter('')}
              className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                typeFilter === ''
                  ? 'bg-blue-900 text-white border-blue-900'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-100'
              }`}
            >
              ทั้งหมด
            </button>
            <button
              onClick={() => setTypeFilter('มูลนิธิ')}
              className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                typeFilter === 'มูลนิธิ'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-100'
              }`}
            >
              มูลนิธิ
            </button>
            <button
              onClick={() => setTypeFilter('สมาคม')}
              className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                typeFilter === 'สมาคม'
                  ? 'bg-green-600 text-white border-green-600'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-100'
              }`}
            >
              สมาคม
            </button>
          </div>

          {/* Show Cancelled Toggle */}
          <label className="flex items-center gap-2 cursor-pointer ml-auto">
            <input
              type="checkbox"
              checked={showCancelled}
              onChange={(e) => setShowCancelled(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-500">แสดงที่ยกเลิก</span>
          </label>

          {/* Clear Filters */}
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <XCircle className="h-4 w-4" />
              ล้างตัวกรอง
            </button>
          )}
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-medium text-gray-700">
            รายชื่อองค์กร
          </h2>
          {!loading && (
            <span className="text-sm text-gray-500">
              {organizations.length} รายการ
            </span>
          )}
        </div>

        {/* List */}
        <div className="border border-gray-200 rounded-lg divide-y divide-gray-200 bg-white">
          {loading ? (
            [...Array(5)].map((_, i) => (
              <div key={i} className="px-4 py-4">
                <div className="h-5 w-64 bg-gray-100 rounded animate-pulse mb-2" />
                <div className="h-4 w-32 bg-gray-100 rounded animate-pulse" />
              </div>
            ))
          ) : organizations.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="h-10 w-10 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500 text-sm">
                {hasFilters ? 'ไม่พบองค์กรที่ตรงกับเงื่อนไข' : 'ยังไม่มีข้อมูลองค์กร'}
              </p>
            </div>
          ) : (
            organizations.map((org) => (
              <Link
                key={org.id}
                href={`/organizations/${org.id}`}
                className={`flex items-center gap-4 px-4 py-4 hover:bg-gray-50 transition-colors group ${
                  org.isCancelled ? 'bg-red-50/50' : ''
                }`}
              >
                {/* Logo */}
                <div className="flex-shrink-0">
                  {org.logoStoragePath ? (
                    <div className="w-12 h-12 rounded-lg border border-gray-200 overflow-hidden bg-white">
                      <img
                        src={getOrganizationLogoUrl(org.id, org.logoStoragePath)}
                        alt={`Logo ${org.name}`}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center bg-gray-50">
                      <Image className="h-5 w-5 text-gray-300" />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-medium text-gray-900 truncate">
                      {org.name || 'องค์กรไม่มีชื่อ'}
                    </h3>
                    {/* Type Badge */}
                    <span className={`px-2 py-0.5 text-xs font-medium rounded ${
                      org.type === 'มูลนิธิ'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {org.type}
                    </span>
                    {org.shortName && (
                      <span className="px-2 py-0.5 text-xs font-medium rounded bg-gray-100 text-gray-600">
                        {org.shortName}
                      </span>
                    )}
                    {org.isCancelled && (
                      <span className="px-2 py-0.5 text-xs font-medium rounded bg-red-100 text-red-700">
                        ยกเลิก
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    {org.registrationNumber && (
                      <span>เลขทะเบียน: {org.registrationNumber}</span>
                    )}
                    <span className="flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" />
                      {org.documents?.length || 0} เอกสาร
                    </span>
                    {org.type === 'มูลนิธิ' && (
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {org.committeeMembers?.length || 0} กรรมการ
                      </span>
                    )}
                  </div>
                </div>

                {/* Arrow */}
                <ChevronRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
              </Link>
            ))
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-auto">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <p className="text-xs text-gray-400 text-center">
            ระบบทะเบียนองค์กร
          </p>
        </div>
      </footer>
    </main>
  );
}
