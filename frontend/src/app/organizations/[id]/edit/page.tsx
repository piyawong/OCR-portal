'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Save, Trash2, Image, Upload, X, Building2 } from 'lucide-react';
import Link from 'next/link';
import {
  getOrganization,
  updateOrganization,
  deleteOrganization,
  uploadOrganizationLogo,
  deleteOrganizationLogo,
  getOrganizationLogoUrl,
  type Organization,
} from '@/lib/api';

export default function EditOrganizationPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Form fields
  const [name, setName] = useState('');
  const [type, setType] = useState<'มูลนิธิ' | 'สมาคม'>('มูลนิธิ');
  const [isCancelled, setIsCancelled] = useState(false);
  const [address, setAddress] = useState('');

  // Foundation-specific
  const [shortName, setShortName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [districtOffice, setDistrictOffice] = useState('');
  const [logoDescription, setLogoDescription] = useState('');

  // Association-specific
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  // Logo
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoKey, setLogoKey] = useState(0);

  const fetchOrganization = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getOrganization(id);
      setOrganization(data);

      // Set form values
      setName(data.name || '');
      setType(data.type);
      setIsCancelled(data.isCancelled || false);
      setAddress(data.address || '');

      // Foundation-specific
      setShortName(data.shortName || '');
      setRegistrationNumber(data.registrationNumber || '');
      setDistrictOffice(data.districtOffice || '');
      setLogoDescription(data.logoDescription || '');

      // Association-specific
      setDescription(data.description || '');
      setPhone(data.phone || '');
      setEmail(data.email || '');
    } catch {
      router.push('/organizations');
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    fetchOrganization();
  }, [fetchOrganization]);

  const handleSave = async () => {
    try {
      setSaving(true);

      const data: Parameters<typeof updateOrganization>[1] = {
        name,
        type,
        isCancelled,
        address: address || undefined,
      };

      if (type === 'มูลนิธิ') {
        data.shortName = shortName || undefined;
        data.registrationNumber = registrationNumber || undefined;
        data.districtOffice = districtOffice || undefined;
        data.logoDescription = logoDescription || undefined;
      } else {
        data.description = description || undefined;
        data.phone = phone || undefined;
        data.email = email || undefined;
      }

      await updateOrganization(id, data);
      router.push(`/organizations/${id}`);
    } catch (error) {
      console.error('Failed to save:', error);
      alert('บันทึกไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await deleteOrganization(id);
      router.push('/organizations');
    } catch (error) {
      console.error('Failed to delete:', error);
      alert('ลบไม่สำเร็จ');
    } finally {
      setDeleting(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingLogo(true);
      const updated = await uploadOrganizationLogo(id, file);
      setOrganization(updated);
      setLogoKey((prev) => prev + 1);
    } catch (error) {
      console.error('Failed to upload logo:', error);
      alert('อัปโหลดโลโก้ไม่สำเร็จ');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleLogoDelete = async () => {
    try {
      setUploadingLogo(true);
      const updated = await deleteOrganizationLogo(id);
      setOrganization(updated);
      setLogoKey((prev) => prev + 1);
    } catch (error) {
      console.error('Failed to delete logo:', error);
      alert('ลบโลโก้ไม่สำเร็จ');
    } finally {
      setUploadingLogo(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[var(--background)]">
        <div className="max-w-2xl mx-auto px-6 py-16">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-[var(--muted)] rounded w-1/3" />
            <div className="h-40 bg-[var(--muted)] rounded" />
            <div className="h-40 bg-[var(--muted)] rounded" />
          </div>
        </div>
      </main>
    );
  }

  if (!organization) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <div className="max-w-2xl mx-auto px-6 py-16">
        {/* Header */}
        <header className="mb-8">
          <Link
            href={`/organizations/${id}`}
            className="inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            กลับ
          </Link>
          <h1 className="text-2xl font-semibold text-[var(--foreground)]">
            แก้ไขข้อมูลองค์กร
          </h1>
        </header>

        {/* Form */}
        <div className="space-y-8">
          {/* Logo Section (Foundation only) */}
          {type === 'มูลนิธิ' && (
            <section className="p-6 rounded-xl border border-[var(--border)] bg-[var(--background)]">
              <h2 className="text-lg font-medium text-[var(--foreground)] mb-4 flex items-center gap-2">
                <Image className="h-5 w-5" />
                โลโก้
              </h2>
              <div className="flex items-start gap-6">
                {organization.logoStoragePath ? (
                  <div className="relative group">
                    <img
                      key={logoKey}
                      src={getOrganizationLogoUrl(id, organization.logoStoragePath)}
                      alt="Logo"
                      className="w-32 h-32 object-contain border border-[var(--border)] rounded-lg bg-white"
                    />
                    <button
                      onClick={handleLogoDelete}
                      disabled={uploadingLogo}
                      className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="w-32 h-32 border-2 border-dashed border-[var(--border)] rounded-lg flex items-center justify-center bg-[var(--muted)]/30">
                    <Building2 className="h-12 w-12 text-[var(--muted-foreground)]" />
                  </div>
                )}
                <div className="flex-1">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] text-sm font-medium cursor-pointer hover:bg-[var(--muted)] transition-colors">
                    <Upload className="h-4 w-4" />
                    {uploadingLogo ? 'กำลังอัปโหลด...' : 'อัปโหลดโลโก้'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      disabled={uploadingLogo}
                      className="hidden"
                    />
                  </label>
                  <p className="text-xs text-[var(--muted-foreground)] mt-2">
                    รองรับไฟล์ PNG, JPG, GIF ขนาดไม่เกิน 5MB
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Basic Info */}
          <section className="p-6 rounded-xl border border-[var(--border)] bg-[var(--background)]">
            <h2 className="text-lg font-medium text-[var(--foreground)] mb-4">
              ข้อมูลพื้นฐาน
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
                  ชื่อองค์กร *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 focus:border-[var(--accent)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
                    ประเภท *
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as 'มูลนิธิ' | 'สมาคม')}
                    className="w-full h-10 px-3 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 focus:border-[var(--accent)]"
                  >
                    <option value="มูลนิธิ">มูลนิธิ</option>
                    <option value="สมาคม">สมาคม</option>
                  </select>
                </div>

                <div className="flex items-center gap-3 pt-6">
                  <input
                    type="checkbox"
                    id="isCancelled"
                    checked={isCancelled}
                    onChange={(e) => setIsCancelled(e.target.checked)}
                    className="rounded border-[var(--border)] text-red-600 focus:ring-red-500"
                  />
                  <label htmlFor="isCancelled" className="text-sm text-[var(--foreground)]">
                    ยกเลิกแล้ว
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
                  ที่อยู่
                </label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 focus:border-[var(--accent)] resize-none"
                />
              </div>
            </div>
          </section>

          {/* Type-specific fields */}
          {type === 'มูลนิธิ' ? (
            <section className="p-6 rounded-xl border border-[var(--border)] bg-[var(--background)]">
              <h2 className="text-lg font-medium text-[var(--foreground)] mb-4">
                ข้อมูลมูลนิธิ
              </h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
                      ชื่อย่อ
                    </label>
                    <input
                      type="text"
                      value={shortName}
                      onChange={(e) => setShortName(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
                      เลขทะเบียน
                    </label>
                    <input
                      type="text"
                      value={registrationNumber}
                      onChange={(e) => setRegistrationNumber(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 focus:border-[var(--accent)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
                    สำนักงานเขต
                  </label>
                  <input
                    type="text"
                    value={districtOffice}
                    onChange={(e) => setDistrictOffice(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
                    คำอธิบายโลโก้
                  </label>
                  <textarea
                    value={logoDescription}
                    onChange={(e) => setLogoDescription(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 focus:border-[var(--accent)] resize-none"
                  />
                </div>
              </div>
            </section>
          ) : (
            <section className="p-6 rounded-xl border border-[var(--border)] bg-[var(--background)]">
              <h2 className="text-lg font-medium text-[var(--foreground)] mb-4">
                ข้อมูลสมาคม
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
                    รายละเอียด
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 focus:border-[var(--accent)] resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
                      โทรศัพท์
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
                      อีเมล
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 focus:border-[var(--accent)]"
                    />
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between pt-4">
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"
            >
              <Trash2 className="h-4 w-4" />
              ลบองค์กร
            </button>

            <div className="flex items-center gap-3">
              <Link
                href={`/organizations/${id}`}
                className="px-4 py-2 text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
              >
                ยกเลิก
              </Link>
              <button
                onClick={handleSave}
                disabled={saving || !name.trim()}
                className="px-6 py-2 text-sm font-medium rounded-lg bg-[var(--accent)] text-white hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                {saving ? 'กำลังบันทึก...' : 'บันทึก'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[var(--background)] rounded-xl p-6 max-w-md mx-4 shadow-xl">
            <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">
              ยืนยันการลบ
            </h3>
            <p className="text-[var(--muted-foreground)] mb-6">
              คุณต้องการลบ "{organization.name}" หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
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
