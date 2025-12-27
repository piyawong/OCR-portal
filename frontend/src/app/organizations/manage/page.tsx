'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Plus,
  Search,
  Building2,
  Pencil,
  Trash2,
  ChevronRight,
  Filter,
  XCircle,
  Image,
} from 'lucide-react';
import Link from 'next/link';
import {
  getOrganizations,
  createOrganization,
  deleteOrganization,
  getOrganizationLogoUrl,
  type Organization,
  type CreateOrganizationInput,
} from '@/lib/api';

export default function ManageOrganizationsPage() {
  const router = useRouter();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [showCancelled, setShowCancelled] = useState(false);

  // Create modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<'มูลนิธิ' | 'สมาคม'>('มูลนิธิ');

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState<Organization | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchOrganizations = useCallback(
    async (search?: string, type?: string, isCancelled?: boolean) => {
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
    },
    []
  );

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

  const handleCreate = async () => {
    if (!newName.trim()) return;

    try {
      setCreating(true);
      const data: CreateOrganizationInput = {
        name: newName.trim(),
        type: newType,
      };
      const created = await createOrganization(data);
      setShowCreateModal(false);
      setNewName('');
      setNewType('มูลนิธิ');
      router.push(`/organizations/${created.id}/edit`);
    } catch (error) {
      console.error('Failed to create:', error);
      alert('สร้างองค์กรไม่สำเร็จ');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      await deleteOrganization(deleteTarget.id);
      setDeleteTarget(null);
      fetchOrganizations(query, typeFilter, showCancelled ? true : undefined);
    } catch (error) {
      console.error('Failed to delete:', error);
      alert('ลบองค์กรไม่สำเร็จ');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <div className="max-w-4xl mx-auto px-6 py-16">
        {/* Header */}
        <header className="mb-8">
          <Link
            href="/organizations"
            className="inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            กลับ
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-[var(--foreground)]">
                จัดการองค์กร
              </h1>
              <p className="text-[var(--muted-foreground)] mt-1">
                เพิ่ม แก้ไข หรือลบข้อมูลองค์กร
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[var(--accent)] text-white hover:opacity-90 transition-opacity"
            >
              <Plus className="h-4 w-4" />
              เพิ่มองค์กร
            </button>
          </div>
        </header>

        {/* Search & Filters */}
        <div className="space-y-4 mb-8">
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

        {/* Organizations List */}
        <div className="bg-[var(--background)] rounded-xl border border-[var(--border)] overflow-hidden">
          {loading ? (
            <div className="p-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 bg-[var(--muted)] animate-pulse rounded-lg mb-3" />
              ))}
            </div>
          ) : organizations.length === 0 ? (
            <div className="text-center py-16">
              <Building2 className="h-12 w-12 mx-auto text-[var(--muted-foreground)] mb-4" />
              <p className="text-[var(--muted-foreground)]">
                {hasFilters ? 'ไม่พบองค์กรที่ตรงกับเงื่อนไข' : 'ยังไม่มีข้อมูลองค์กร'}
              </p>
              {!hasFilters && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="inline-flex items-center gap-2 mt-4 px-4 py-2 text-sm font-medium rounded-lg bg-[var(--accent)] text-white hover:opacity-90 transition-opacity"
                >
                  <Plus className="h-4 w-4" />
                  เพิ่มองค์กรแรก
                </button>
              )}
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--muted)]/30">
                  <th className="text-left px-4 py-3 text-sm font-medium text-[var(--muted-foreground)]">
                    องค์กร
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-[var(--muted-foreground)] w-24">
                    ประเภท
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-[var(--muted-foreground)] w-24">
                    สถานะ
                  </th>
                  <th className="text-right px-4 py-3 text-sm font-medium text-[var(--muted-foreground)] w-32">
                    การกระทำ
                  </th>
                </tr>
              </thead>
              <tbody>
                {organizations.map((org) => (
                  <tr
                    key={org.id}
                    className={`border-b border-[var(--border)] last:border-0 hover:bg-[var(--muted)]/30 transition-colors ${
                      org.isCancelled ? 'bg-red-50/30' : ''
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* Logo */}
                        {org.logoStoragePath ? (
                          <div className="w-10 h-10 rounded-lg border border-[var(--border)] overflow-hidden bg-white flex-shrink-0">
                            <img
                              src={getOrganizationLogoUrl(org.id, org.logoStoragePath)}
                              alt=""
                              className="w-full h-full object-contain"
                            />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-lg border border-dashed border-[var(--border)] flex items-center justify-center bg-[var(--muted)]/30 flex-shrink-0">
                            <Image className="h-5 w-5 text-[var(--muted-foreground)]" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-medium text-[var(--foreground)] truncate">
                            {org.name || 'องค์กรไม่มีชื่อ'}
                          </p>
                          {org.shortName && (
                            <p className="text-xs text-[var(--muted-foreground)]">
                              {org.shortName}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 text-xs rounded-full ${
                          org.type === 'มูลนิธิ'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {org.type}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {org.isCancelled ? (
                        <span className="px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-700">
                          ยกเลิก
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700">
                          ปกติ
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/organizations/${org.id}`}
                          className="p-2 text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] rounded-lg transition-colors"
                          title="ดู"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/organizations/${org.id}/edit`}
                          className="p-2 text-[var(--muted-foreground)] hover:text-[var(--accent)] hover:bg-[var(--accent)]/10 rounded-lg transition-colors"
                          title="แก้ไข"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => setDeleteTarget(org)}
                          className="p-2 text-[var(--muted-foreground)] hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="ลบ"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer Count */}
        {!loading && organizations.length > 0 && (
          <p className="text-center text-sm text-[var(--muted-foreground)] mt-6">
            {organizations.length} องค์กร
          </p>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[var(--background)] rounded-xl p-6 max-w-md w-full mx-4 shadow-xl">
            <h3 className="text-lg font-semibold text-[var(--foreground)] mb-4">
              เพิ่มองค์กรใหม่
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
                  ชื่อองค์กร *
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="ระบุชื่อองค์กร"
                  className="w-full h-10 px-3 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 focus:border-[var(--accent)]"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
                  ประเภท *
                </label>
                <div className="flex gap-3">
                  <button
                    onClick={() => setNewType('มูลนิธิ')}
                    className={`flex-1 px-4 py-2 text-sm rounded-lg border transition-colors ${
                      newType === 'มูลนิธิ'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--muted)]'
                    }`}
                  >
                    มูลนิธิ
                  </button>
                  <button
                    onClick={() => setNewType('สมาคม')}
                    className={`flex-1 px-4 py-2 text-sm rounded-lg border transition-colors ${
                      newType === 'สมาคม'
                        ? 'bg-green-600 text-white border-green-600'
                        : 'border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--muted)]'
                    }`}
                  >
                    สมาคม
                  </button>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewName('');
                  setNewType('มูลนิธิ');
                }}
                className="px-4 py-2 text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleCreate}
                disabled={creating || !newName.trim()}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-[var(--accent)] text-white hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {creating ? 'กำลังสร้าง...' : 'สร้าง'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[var(--background)] rounded-xl p-6 max-w-md mx-4 shadow-xl">
            <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">
              ยืนยันการลบ
            </h3>
            <p className="text-[var(--muted-foreground)] mb-6">
              คุณต้องการลบ "{deleteTarget.name}" หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {deleting ? 'กำลังลบ...' : 'ลบ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
