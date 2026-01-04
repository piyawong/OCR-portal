'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Building2,
  MapPin,
  FileText,
  Users,
  Download,
  Hash,
  Pencil,
  Upload,
  Image,
  Trash2,
  X,
  Plus,
  Folder,
  FolderPlus,
  ChevronRight,
  Home,
  Phone,
  Mail,
  AlertCircle,
} from 'lucide-react';
import {
  getOrganization,
  getOrganizationDocuments,
  getOrganizationDocumentDownloadUrl,
  getOrganizationLogoUrl,
  uploadOrganizationLogo,
  deleteOrganizationLogo,
  uploadOrganizationDocument,
  deleteOrganizationDocument,
  createFolder,
  deleteFolder,
  type Organization,
  type CharterSection,
  type OrganizationDocument,
} from '@/lib/api';
import { useAdmin } from '@/lib/admin-context';

// Helper function to format date in Thai format
function formatThaiDate(dateString?: string): string {
  if (!dateString) return '-';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

// Helper function to calculate member status based on appointmentDate and memberTermDuration
function getMemberStatus(
  appointmentDate?: string,
  memberTermDuration?: number
): { isActive: boolean; label: string; expiryDate?: Date } {
  if (!appointmentDate) {
    return { isActive: true, label: 'ไม่ระบุ' };
  }

  const startDate = new Date(appointmentDate);
  if (isNaN(startDate.getTime())) {
    return { isActive: true, label: 'ไม่ระบุ' };
  }

  // Default term duration is 4 years if not specified
  const termYears = memberTermDuration || 4;
  const expiryDate = new Date(startDate);
  expiryDate.setFullYear(expiryDate.getFullYear() + termYears);

  const now = new Date();
  const isActive = now <= expiryDate;

  return {
    isActive,
    label: isActive ? 'ดำรงตำแหน่ง' : 'หมดวาระ',
    expiryDate,
  };
}

// Helper function to parse content and separate main content from sub-items
function parseArticleContent(content: string): { mainContent: string; subItems: { number: string; content: string }[] } {
  const lines = content.split('\n');
  const subItems: { number: string; content: string }[] = [];
  let mainContent = '';
  let isCollectingMain = true;
  let currentSubItem: { number: string; content: string } | null = null;

  for (const line of lines) {
    const subItemMatch = line.match(/^(\d+\.\d+|[๐-๙]+\.[๐-๙]+)\s+(.*)$/);

    if (subItemMatch) {
      isCollectingMain = false;
      if (currentSubItem) {
        subItems.push(currentSubItem);
      }
      currentSubItem = {
        number: subItemMatch[1],
        content: subItemMatch[2].trim()
      };
    } else if (currentSubItem && line.trim()) {
      currentSubItem.content += '\n' + line.trim();
    } else if (isCollectingMain) {
      mainContent += (mainContent ? '\n' : '') + line;
    }
  }

  if (currentSubItem) {
    subItems.push(currentSubItem);
  }

  return { mainContent: mainContent.trim(), subItems };
}

export default function OrganizationDetailPage() {
  const { isAdmin } = useAdmin();
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [showDocModal, setShowDocModal] = useState(false);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<OrganizationDocument | null>(null);

  // URL-based state
  const activeTab = (searchParams.get('tab') as 'charter' | 'committee' | 'documents' | 'info') || 'charter';
  const currentFolderId = searchParams.get('folder') || undefined;

  // Folder navigation state
  const [documents, setDocuments] = useState<OrganizationDocument[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [currentFolder, setCurrentFolder] = useState<OrganizationDocument | null>(null);

  const fetchOrganization = async () => {
    try {
      const data = await getOrganization(params.id as string);
      setOrganization(data);
      if (data.logoStoragePath) {
        setLogoUrl(getOrganizationLogoUrl(data.id, data.logoStoragePath));
      } else {
        setLogoUrl(null);
      }
    } catch {
      setOrganization(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchDocuments = async () => {
    if (!organization) return;
    setLoadingDocs(true);
    try {
      const data = await getOrganizationDocuments(organization.id, currentFolderId);
      setDocuments(data);

      if (currentFolderId) {
        const findFolder = (docs: OrganizationDocument[]): OrganizationDocument | null => {
          for (const doc of docs) {
            if (doc.id === currentFolderId && doc.isFolder) {
              return doc;
            }
            if (doc.children && doc.children.length > 0) {
              const found = findFolder(doc.children);
              if (found) return found;
            }
          }
          return null;
        };

        const folder = findFolder(organization.documents || []);

        if (folder) {
          setCurrentFolder(folder);
          if (typeof window !== 'undefined') {
            sessionStorage.setItem(`folder_${folder.id}`, JSON.stringify({ id: folder.id, name: folder.name }));
          }
        } else {
          if (typeof window !== 'undefined') {
            const cached = sessionStorage.getItem(`folder_${currentFolderId}`);
            if (cached) {
              setCurrentFolder(JSON.parse(cached));
            }
          }
        }
      } else {
        setCurrentFolder(null);
      }
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    } finally {
      setLoadingDocs(false);
    }
  };

  useEffect(() => {
    fetchOrganization();
  }, [params.id]);

  useEffect(() => {
    if (organization && activeTab === 'documents') {
      fetchDocuments();
    }
  }, [organization, currentFolderId, activeTab]);

  const updateURL = (tab?: string, folderId?: string) => {
    const newParams = new URLSearchParams();
    if (tab && tab !== 'charter') {
      newParams.set('tab', tab);
    }
    if (folderId) {
      newParams.set('folder', folderId);
    }
    const queryString = newParams.toString();
    router.push(`/organizations/${params.id}${queryString ? '?' + queryString : ''}`, { scroll: false });
  };

  const handleTabChange = (tab: 'charter' | 'committee' | 'documents' | 'info') => {
    updateURL(tab, undefined);
  };

  const handlePreview = (doc: OrganizationDocument) => {
    if (doc.isFolder) return;
    setPreviewDoc(doc);
  };

  const handleDownload = (doc: OrganizationDocument) => {
    if (doc.isFolder) return;
    const url = getOrganizationDocumentDownloadUrl(doc.id);
    window.open(url, '_blank');
  };

  const handleFolderClick = (folder: OrganizationDocument) => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(`folder_${folder.id}`, JSON.stringify({ id: folder.id, name: folder.name }));
    }
    updateURL('documents', folder.id);
  };

  const handleBackToParent = () => {
    updateURL('documents', undefined);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !organization) return;

    setUploadingLogo(true);
    try {
      await uploadOrganizationLogo(organization.id, file);
      await fetchOrganization();
    } catch (error) {
      console.error('Failed to upload logo:', error);
      alert('อัปโหลดโลโก้ไม่สำเร็จ');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleLogoDelete = async () => {
    if (!organization || !confirm('ต้องการลบโลโก้หรือไม่?')) return;

    try {
      await deleteOrganizationLogo(organization.id);
      setLogoUrl(null);
      await fetchOrganization();
    } catch (error) {
      console.error('Failed to delete logo:', error);
      alert('ลบโลโก้ไม่สำเร็จ');
    }
  };

  const uploadFile = async (file: File) => {
    if (!organization) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert('กรุณาเลือกไฟล์ PDF เท่านั้น');
      return;
    }

    setUploadingDoc(true);
    try {
      await uploadOrganizationDocument(organization.id, file, currentFolderId);
      setShowDocModal(false);
      await fetchDocuments();
    } catch (error) {
      console.error('Failed to upload document:', error);
      alert('อัปโหลดเอกสารไม่สำเร็จ');
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleCreateFolder = async () => {
    if (!organization || !folderName.trim()) return;

    try {
      await createFolder({
        organizationId: organization.id,
        name: folderName.trim(),
        parentId: currentFolderId,
      });
      setShowFolderModal(false);
      setFolderName('');
      await fetchDocuments();
    } catch (error) {
      console.error('Failed to create folder:', error);
      alert('สร้างโฟลเดอร์ไม่สำเร็จ');
    }
  };

  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await uploadFile(file);
  };

  const handleDocDelete = async (doc: OrganizationDocument) => {
    const itemType = doc.isFolder ? 'โฟลเดอร์' : 'เอกสาร';
    if (!confirm(`ต้องการลบ${itemType} "${doc.name}" หรือไม่?${doc.isFolder ? ' (รวมไฟล์ทั้งหมดภายใน)' : ''}`)) return;

    try {
      if (doc.isFolder) {
        await deleteFolder(doc.id);
      } else {
        await deleteOrganizationDocument(doc.id);
      }
      await fetchDocuments();
    } catch (error) {
      console.error('Failed to delete:', error);
      alert(`ลบ${itemType}ไม่สำเร็จ`);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="h-6 w-24 bg-gray-200 rounded animate-pulse mb-8" />
          <div className="h-8 w-96 bg-gray-200 rounded animate-pulse mb-4" />
          <div className="h-64 bg-gray-200 rounded animate-pulse" />
        </div>
      </main>
    );
  }

  if (!organization) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-5xl mx-auto px-6 py-16 text-center">
          <Building2 className="h-12 w-12 mx-auto text-gray-300 mb-4" />
          <h1 className="text-lg font-medium text-gray-900 mb-2">
            ไม่พบข้อมูลองค์กร
          </h1>
          <Link
            href="/organizations"
            className="text-blue-600 hover:underline text-sm"
          >
            กลับหน้ารายการ
          </Link>
        </div>
      </main>
    );
  }

  const countAllDocuments = (docs: OrganizationDocument[]): number => {
    return docs.reduce((total, doc) => {
      const currentCount = doc.isFolder ? 0 : 1;
      const childCount = doc.children ? countAllDocuments(doc.children) : 0;
      return total + currentCount + childCount;
    }, 0);
  };

  // Different tabs based on organization type
  const isFoundation = organization.type === 'มูลนิธิ';
  const tabs = isFoundation
    ? [
        { id: 'charter', label: 'ตราสาร', count: organization.charterSections?.length || 0 },
        { id: 'committee', label: 'คณะกรรมการ', count: organization.committeeMembers?.length || 0 },
        { id: 'documents', label: 'เอกสาร', count: organization.documents ? countAllDocuments(organization.documents) : 0 },
      ] as const
    : [
        { id: 'info', label: 'ข้อมูลทั่วไป', count: 0 },
        { id: 'documents', label: 'เอกสาร', count: organization.documents ? countAllDocuments(organization.documents) : 0 },
      ] as const;

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <Link
            href="/organizations"
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>กลับหน้ารายการ</span>
          </Link>

          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-4">
              {/* Logo */}
              <div className="flex-shrink-0">
                <div className="relative group">
                  {logoUrl ? (
                    <div className="w-20 h-20 rounded-lg border border-gray-200 overflow-hidden bg-white">
                      <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" />
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50">
                      <Image className="h-8 w-8 text-gray-300" />
                    </div>
                  )}
                  {isAdmin && (
                    <div className="absolute inset-0 bg-black/50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                      <label className="p-1.5 bg-white rounded-full cursor-pointer hover:bg-gray-100">
                        <Upload className="h-4 w-4 text-gray-700" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                          disabled={uploadingLogo}
                        />
                      </label>
                      {logoUrl && (
                        <button
                          onClick={handleLogoDelete}
                          className="p-1.5 bg-white rounded-full hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </button>
                      )}
                    </div>
                  )}
                  {uploadingLogo && (
                    <div className="absolute inset-0 bg-white/80 rounded-lg flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <h1 className="text-2xl font-semibold text-gray-900">
                    {organization.name || 'องค์กรไม่มีชื่อ'}
                  </h1>
                  {/* Type Badge */}
                  <span className={`px-2 py-1 text-sm font-medium rounded ${
                    organization.type === 'มูลนิธิ'
                      ? 'bg-blue-50 text-blue-700'
                      : 'bg-green-50 text-green-700'
                  }`}>
                    {organization.type}
                  </span>
                  {organization.shortName && (
                    <span className="px-2 py-1 text-sm font-medium rounded bg-gray-100 text-gray-700">
                      {organization.shortName}
                    </span>
                  )}
                  {organization.isCancelled && (
                    <span className="px-2 py-1 text-sm font-medium rounded bg-red-100 text-red-700 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      ยกเลิก
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-500">
                  {organization.registrationNumber && (
                    <span className="flex items-center gap-1.5">
                      <Hash className="h-4 w-4" />
                      เลขทะเบียน {organization.registrationNumber}
                    </span>
                  )}
                  {organization.phone && (
                    <span className="flex items-center gap-1.5">
                      <Phone className="h-4 w-4" />
                      {organization.phone}
                    </span>
                  )}
                  {organization.email && (
                    <span className="flex items-center gap-1.5">
                      <Mail className="h-4 w-4" />
                      {organization.email}
                    </span>
                  )}
                </div>

                {organization.address && (
                  <div className="flex items-start gap-1.5 text-sm text-gray-500 mt-2">
                    <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>{organization.address}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              {isAdmin && (
                <Link
                  href={`/organizations/${organization.id}/edit`}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Pencil className="h-4 w-4" />
                  แก้ไข
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-5xl mx-auto px-6">
          <nav className="flex gap-6 -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id as any)}
                className={`py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span className={`ml-2 px-1.5 py-0.5 text-xs rounded ${
                    activeTab === tab.id ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Info Tab (for สมาคม) */}
        {activeTab === 'info' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">ข้อมูลทั่วไป</h2>
            <div className="space-y-4">
              {organization.description && (
                <div>
                  <label className="text-sm font-medium text-gray-500">รายละเอียด</label>
                  <p className="text-gray-900 mt-1">{organization.description}</p>
                </div>
              )}
              {organization.address && (
                <div>
                  <label className="text-sm font-medium text-gray-500">ที่อยู่</label>
                  <p className="text-gray-900 mt-1">{organization.address}</p>
                </div>
              )}
              {organization.phone && (
                <div>
                  <label className="text-sm font-medium text-gray-500">เบอร์โทรศัพท์</label>
                  <p className="text-gray-900 mt-1">{organization.phone}</p>
                </div>
              )}
              {organization.email && (
                <div>
                  <label className="text-sm font-medium text-gray-500">อีเมล</label>
                  <p className="text-gray-900 mt-1">{organization.email}</p>
                </div>
              )}
              {!organization.description && !organization.phone && !organization.email && (
                <p className="text-gray-500">ยังไม่มีข้อมูลเพิ่มเติม</p>
              )}
            </div>
          </div>
        )}

        {/* Charter Tab */}
        {activeTab === 'charter' && isFoundation && (
          <div className="bg-white rounded-lg border border-gray-200">
            {organization.charterSections?.length === 0 ? (
              <div className="text-center py-16">
                <FileText className="h-10 w-10 mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500 text-sm">ยังไม่มีข้อมูลตราสาร</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {organization.charterSections?.map((section: CharterSection) => (
                  <div key={section.id} className="p-6">
                    <h3 className="text-base font-semibold text-gray-900 mb-4">
                      หมวดที่ {section.number} {section.title}
                    </h3>

                    {section.articles?.length > 0 ? (
                      <div className="space-y-4">
                        {section.articles.map((article) => {
                          const hasDbSubItems = article.subItems && article.subItems.length > 0;
                          const parsed = !hasDbSubItems ? parseArticleContent(article.content) : null;
                          const displaySubItems = hasDbSubItems
                            ? article.subItems!.map(s => ({ number: s.number, content: s.content }))
                            : (parsed?.subItems || []);
                          const mainContent = hasDbSubItems ? article.content : (parsed?.mainContent || article.content);

                          return (
                            <div key={article.id}>
                              <div className="flex gap-3">
                                <span className="text-sm font-medium text-blue-600 flex-shrink-0 w-12">
                                  ข้อ {article.number}
                                </span>
                                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                                  {mainContent}
                                </p>
                              </div>
                              {displaySubItems.length > 0 && (
                                <div className="ml-16 mt-2 space-y-2">
                                  {displaySubItems.map((subItem, idx) => (
                                    <div key={idx} className="flex gap-3">
                                      <span className="text-sm font-medium text-blue-500 flex-shrink-0 w-12">
                                        {subItem.number}
                                      </span>
                                      <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                                        {subItem.content}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400">ไม่มีข้อในหมวดนี้</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Committee Tab */}
        {activeTab === 'committee' && isFoundation && (
          <div className="bg-white rounded-lg border border-gray-200">
            {/* Term Duration Info */}
            <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
              <span className="text-sm text-gray-600">
                วาระการดำรงตำแหน่ง:{' '}
                <span className="font-medium text-gray-900">
                  {organization.charterSections?.find(s => s.memberTermDuration)?.memberTermDuration || 4} ปี
                </span>
              </span>
            </div>
            {organization.committeeMembers?.length === 0 ? (
              <div className="text-center py-16">
                <Users className="h-10 w-10 mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500 text-sm">ยังไม่มีข้อมูลคณะกรรมการ</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider w-16">ลำดับ</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">ชื่อ-สกุล</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">ที่อยู่</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">เบอร์โทร</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">ตำแหน่ง</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">วันที่รับตำแหน่ง</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">สถานะ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {organization.committeeMembers?.map((member, index) => {
                      // Get memberTermDuration from first charter section that has it, or default to 4
                      const termDuration = organization.charterSections?.find(s => s.memberTermDuration)?.memberTermDuration || 4;
                      const status = getMemberStatus(member.appointmentDate, termDuration);

                      return (
                        <tr key={member.id} className="hover:bg-gray-50">
                          <td className="py-3 px-4 text-sm text-gray-500">{index + 1}</td>
                          <td className="py-3 px-4 text-sm font-medium text-gray-900">{member.name || '-'}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{member.address || '-'}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{member.phone || '-'}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{member.position || '-'}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{formatThaiDate(member.appointmentDate)}</td>
                          <td className="py-3 px-4">
                            <div className="relative group inline-block">
                              <div
                                className={`w-3 h-3 rounded-full cursor-help ${
                                  status.label === 'ไม่ระบุ'
                                    ? 'bg-gray-400'
                                    : status.isActive
                                      ? 'bg-green-500'
                                      : 'bg-red-500'
                                }`}
                              />
                              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs font-medium text-white bg-gray-900 rounded whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                                {status.label}
                                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Documents Tab */}
        {activeTab === 'documents' && (
          <div className="space-y-4">
            {/* Breadcrumb Navigation */}
            <div className="flex items-center gap-2 text-sm">
              <button
                onClick={handleBackToParent}
                className={`flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 transition-colors ${!currentFolderId ? 'text-blue-600 font-medium' : 'text-gray-600'}`}
              >
                <Home className="h-4 w-4" />
                <span>รูท</span>
              </button>
              {currentFolderId && currentFolder && (
                <>
                  <ChevronRight className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-900 font-medium">{currentFolder.name}</span>
                </>
              )}
            </div>

            {/* Action Buttons - Admin only */}
            {isAdmin && (
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowFolderModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <FolderPlus className="h-4 w-4" />
                  สร้างโฟลเดอร์
                </button>
                <button
                  onClick={() => setShowDocModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  อัปโหลดไฟล์
                </button>
              </div>
            )}

            <div className="bg-white rounded-lg border border-gray-200">
              {loadingDocs ? (
                <div className="text-center py-16">
                  <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
                </div>
              ) : documents.length === 0 ? (
                <div className="text-center py-16">
                  <Folder className="h-10 w-10 mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500 text-sm">โฟลเดอร์นี้ว่างเปล่า</p>
                  {isAdmin && (
                    <div className="mt-4 flex gap-2 justify-center">
                      <button
                        onClick={() => setShowFolderModal(true)}
                        className="text-sm text-blue-600 hover:underline"
                      >
                        สร้างโฟลเดอร์
                      </button>
                      <span className="text-gray-300">หรือ</span>
                      <button
                        onClick={() => setShowDocModal(true)}
                        className="text-sm text-blue-600 hover:underline"
                      >
                        อัปโหลดไฟล์
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-4 hover:bg-gray-50 group"
                    >
                      <div
                        className="flex items-center gap-3 flex-1 cursor-pointer"
                        onClick={() => doc.isFolder ? handleFolderClick(doc) : handlePreview(doc)}
                      >
                        <div className={`w-10 h-10 rounded flex items-center justify-center ${doc.isFolder ? 'bg-blue-50' : 'bg-gray-100'}`}>
                          {doc.isFolder ? (
                            <Folder className="h-5 w-5 text-blue-600" />
                          ) : (
                            <FileText className="h-5 w-5 text-gray-500" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className={`text-sm font-medium truncate ${doc.isFolder ? 'text-blue-600' : 'text-blue-600 hover:text-blue-700'}`}>
                            {doc.name}
                          </h4>
                          {!doc.isFolder && doc.size && (
                            <p className="text-xs text-gray-500">
                              {(doc.size / 1024).toFixed(2)} KB
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {!doc.isFolder && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownload(doc);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <Download className="h-4 w-4" />
                            ดาวน์โหลด
                          </button>
                        )}
                        {isAdmin && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDocDelete(doc);
                            }}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-all"
                            title={`ลบ${doc.isFolder ? 'โฟลเดอร์' : 'ไฟล์'}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Document Upload Modal */}
      {showDocModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowDocModal(false)} />
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900">อัปโหลดไฟล์</h2>
              <button onClick={() => setShowDocModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">เลือกไฟล์</label>
                <label
                  className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer transition-all ${
                    isDragging
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:bg-gray-50 hover:border-gray-400'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <div className="flex flex-col items-center justify-center py-6">
                    <Upload className={`h-10 w-10 mb-3 ${isDragging ? 'text-blue-500' : 'text-gray-400'}`} />
                    {isDragging ? (
                      <p className="text-sm font-medium text-blue-600">ปล่อยไฟล์ที่นี่</p>
                    ) : (
                      <>
                        <p className="text-sm text-gray-600 mb-1">
                          <span className="font-medium text-blue-600">คลิกเพื่อเลือกไฟล์</span> หรือลากไฟล์มาวางที่นี่
                        </p>
                        <p className="text-xs text-gray-400">รองรับไฟล์ PDF เท่านั้น</p>
                      </>
                    )}
                  </div>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleDocUpload}
                    className="hidden"
                    disabled={uploadingDoc}
                  />
                </label>
              </div>
              {uploadingDoc && (
                <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  กำลังอัปโหลด...
                </div>
              )}
              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => setShowDocModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg"
                  disabled={uploadingDoc}
                >
                  ยกเลิก
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Folder Creation Modal */}
      {showFolderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowFolderModal(false)} />
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900">สร้างโฟลเดอร์ใหม่</h2>
              <button onClick={() => setShowFolderModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อโฟลเดอร์</label>
                <input
                  type="text"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  placeholder="กรุณาใส่ชื่อโฟลเดอร์"
                  className="w-full h-10 px-3 rounded-lg border border-gray-300 text-gray-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && folderName.trim()) {
                      handleCreateFolder();
                    }
                  }}
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => {
                    setShowFolderModal(false);
                    setFolderName('');
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleCreateFolder}
                  disabled={!folderName.trim()}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  สร้าง
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PDF Preview Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="relative w-full h-full max-w-7xl max-h-[95vh] m-4 bg-white rounded-lg shadow-xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 flex-shrink-0">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <FileText className="h-5 w-5 text-gray-400 flex-shrink-0" />
                <h2 className="text-lg font-semibold text-gray-900 truncate">{previewDoc.name}</h2>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => handleDownload(previewDoc)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  ดาวน์โหลด
                </button>
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              <iframe
                src={getOrganizationDocumentDownloadUrl(previewDoc.id)}
                className="w-full h-full border-0"
                title={previewDoc.name}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
