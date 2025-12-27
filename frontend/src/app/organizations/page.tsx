'use client';

import { useState, useEffect, useCallback } from 'react';
import { Search, Building2, FileText, Users, ChevronRight, Settings, Image, Filter, XCircle } from 'lucide-react';
import Link from 'next/link';
import { getOrganizations, getOrganizationLogoUrl, type Organization } from '@/lib/api';

export default function OrganizationsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [showCancelled, setShowCancelled] = useState(false);

  const fetchOrganizations = useCallback(async (search?: string, type?: string, isCancelled?: boolean) => {
    try {
      setLoading(true);
      const data = await getOrganizations({
        search: search || undefined,
        type: type || undefined,
        isCancelled: isCancelled || undefined,
      });
      setOrganizations(data);
    } catch {
      setOrganizations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOrganizations(query, typeFilter, showCancelled ? true : undefined);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, typeFilter, showCancelled, fetchOrganizations]);

  const clearFilters = () => {
    setQuery('');
    setTypeFilter('');
    setShowCancelled(false);
  };

  const hasFilters = query || typeFilter || showCancelled;

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <div className="max-w-3xl mx-auto px-6 py-16">
        {/* Header */}
        <header className="mb-12">
          <div className="flex items-center gap-3 mb-2">
            <Building2 className="h-8 w-8 text-[var(--accent)]" />
            <h1 className="text-3xl font-semibold text-[var(--foreground)] tracking-tight">
              องค์กร
            </h1>
          </div>
          <p className="text-[var(--muted-foreground)]">
            ค้นหาข้อมูลมูลนิธิและสมาคม ตราสาร และบัญชีรายชื่อกรรมการ
          </p>
          <Link
            href="/organizations/manage"
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 text-sm font-medium rounded-lg bg-[var(--accent)] text-white hover:opacity-90 transition-opacity"
          >
            <Settings className="h-4 w-4" />
            จัดการองค์กร
          </Link>
        </header>

        {/* Search & Filters */}
        <div className="space-y-4 mb-10">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาองค์กร..."
              className="w-full h-12 pl-11 pr-4 rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 focus:border-[var(--accent)] transition-all"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-[var(--muted-foreground)]" />
              <span className="text-sm text-[var(--muted-foreground)]">ประเภท:</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setTypeFilter('')}
                className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                  typeFilter === ''
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                    : 'border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--muted)]'
                }`}
              >
                ทั้งหมด
              </button>
              <button
                onClick={() => setTypeFilter('มูลนิธิ')}
                className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                  typeFilter === 'มูลนิธิ'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--muted)]'
                }`}
              >
                มูลนิธิ
              </button>
              <button
                onClick={() => setTypeFilter('สมาคม')}
                className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                  typeFilter === 'สมาคม'
                    ? 'bg-green-600 text-white border-green-600'
                    : 'border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--muted)]'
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
                className="rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--accent)]"
              />
              <span className="text-sm text-[var(--muted-foreground)]">แสดงที่ยกเลิก</span>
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
        </div>

        {/* List */}
        <div className="space-y-3">
          {loading ? (
            [...Array(3)].map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-xl bg-[var(--muted)] animate-pulse"
              />
            ))
          ) : organizations.length === 0 ? (
            <div className="text-center py-16">
              <Building2 className="h-12 w-12 mx-auto text-[var(--muted-foreground)] mb-4" />
              <p className="text-[var(--muted-foreground)]">
                {hasFilters ? 'ไม่พบองค์กรที่ตรงกับเงื่อนไข' : 'ยังไม่มีข้อมูลองค์กร'}
              </p>
            </div>
          ) : (
            organizations.map((org) => (
              <Link
                key={org.id}
                href={`/organizations/${org.id}`}
                className={`group block p-5 rounded-xl border transition-all ${
                  org.isCancelled
                    ? 'border-red-200 bg-red-50/30 hover:border-red-300'
                    : 'border-[var(--border)] hover:border-[var(--accent)]/50 hover:bg-[var(--muted)]/30'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Logo */}
                  <div className="flex-shrink-0">
                    {org.logoStoragePath ? (
                      <div className="w-16 h-16 rounded-lg border border-[var(--border)] overflow-hidden bg-white">
                        <img
                          src={getOrganizationLogoUrl(org.id, org.logoStoragePath)}
                          alt={`Logo ${org.name}`}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-lg border-2 border-dashed border-[var(--border)] flex items-center justify-center bg-[var(--muted)]/30">
                        <Image className="h-7 w-7 text-[var(--muted-foreground)]" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-semibold text-[var(--foreground)] truncate">
                        {org.name || 'องค์กรไม่มีชื่อ'}
                      </h3>
                      {/* Type Badge */}
                      <span className={`px-2 py-0.5 text-xs rounded-full ${
                        org.type === 'มูลนิธิ'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-green-100 text-green-700'
                      }`}>
                        {org.type}
                      </span>
                      {/* Short Name */}
                      {org.shortName && (
                        <span className="px-2 py-0.5 text-xs rounded-full bg-[var(--accent)]/10 text-[var(--accent)]">
                          {org.shortName}
                        </span>
                      )}
                      {/* Cancelled Badge */}
                      {org.isCancelled && (
                        <span className="px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-700">
                          ยกเลิก
                        </span>
                      )}
                    </div>
                    {org.address && (
                      <p className="text-sm text-[var(--muted-foreground)] truncate mb-3">
                        {org.address}
                      </p>
                    )}
                    {org.description && !org.address && (
                      <p className="text-sm text-[var(--muted-foreground)] truncate mb-3">
                        {org.description}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-[var(--muted-foreground)]">
                      <span className="flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        {org.documents?.length || 0} เอกสาร
                      </span>
                      {org.type === 'มูลนิธิ' && (
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {org.committeeMembers?.length || 0} กรรมการ
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Arrow */}
                  <ChevronRight className="h-5 w-5 text-[var(--muted-foreground)] group-hover:text-[var(--accent)] transition-colors flex-shrink-0 mt-1" />
                </div>
              </Link>
            ))
          )}
        </div>

        {/* Footer */}
        {!loading && organizations.length > 0 && (
          <p className="text-center text-sm text-[var(--muted-foreground)] mt-8">
            {organizations.length} องค์กร
          </p>
        )}
      </div>
    </main>
  );
}
