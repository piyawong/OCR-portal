const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// ==================== Organization Types ====================

export interface Organization {
  id: string;
  name: string;
  type: 'มูลนิธิ' | 'สมาคม';
  isCancelled: boolean;

  // Common fields
  address?: string;

  // Foundation-specific fields
  shortName?: string;
  logoUrl?: string;
  logoStoragePath?: string;
  registrationNumber?: string;
  districtOffice?: string;
  logoDescription?: string;

  // Association-specific fields
  description?: string;
  phone?: string;
  email?: string;

  // Relations
  documents: OrganizationDocument[];
  charterSections?: CharterSection[];
  committeeMembers?: CommitteeMember[];

  createdAt: string;
  updatedAt: string;
}

export interface OrganizationDocument {
  id: string;
  organizationId: string;
  parentId?: string | null;
  isFolder: boolean;
  name: string;
  storagePath?: string | null;
  mimeType?: string | null;
  size?: number | null;
  children?: OrganizationDocument[];
  createdAt: string;
  updatedAt: string;
}

export interface CharterSection {
  id: string;
  organizationId: string;
  number: string;
  title: string;
  sortOrder: number;
  memberTermDuration?: number;
  articles: CharterArticle[];
}

export interface CharterArticle {
  id: string;
  sectionId: string;
  parentId?: string;
  number: string;
  content: string;
  sortOrder: number;
  subItems?: CharterArticle[];
}

export interface CommitteeMember {
  id: string;
  organizationId: string;
  name: string;
  address?: string;
  phone?: string;
  position?: string;
  sortOrder: number;
  appointmentDate?: string;
}

export interface MetadataDoc {
  id: string;
  organizationId: string;
  name: string;
  category?: string;
  storagePath?: string;
  mimeType?: string;
  size?: number;
  createdAt: string;
  updatedAt: string;
}

// ==================== Organization CRUD ====================

export interface GetOrganizationsParams {
  search?: string;
  type?: string;
  isCancelled?: boolean;
}

export async function getOrganizations(params?: GetOrganizationsParams): Promise<Organization[]> {
  let url = `${API_URL}/organizations`;
  const queryParams = new URLSearchParams();

  if (params?.search) {
    queryParams.append('search', params.search);
  }
  if (params?.type) {
    queryParams.append('type', params.type);
  }
  if (params?.isCancelled !== undefined) {
    queryParams.append('isCancelled', String(params.isCancelled));
  }

  if (queryParams.toString()) {
    url += `?${queryParams.toString()}`;
  }

  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch organizations');
  return res.json();
}

export async function getOrganization(id: string): Promise<Organization> {
  const res = await fetch(`${API_URL}/organizations/${id}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch organization');
  return res.json();
}

export interface CreateOrganizationInput {
  name: string;
  type: 'มูลนิธิ' | 'สมาคม';
  isCancelled?: boolean;

  // Common
  address?: string;

  // Foundation-specific
  shortName?: string;
  logoUrl?: string;
  registrationNumber?: string;
  districtOffice?: string;
  logoDescription?: string;

  // Association-specific
  description?: string;
  phone?: string;
  email?: string;
}

export async function createOrganization(data: CreateOrganizationInput): Promise<Organization> {
  const res = await fetch(`${API_URL}/organizations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create organization');
  return res.json();
}

export interface UpsertOrganizationResult extends Organization {
  _isNew: boolean;
}

/**
 * Upsert organization using registrationNumber as unique key.
 * If organization with same registrationNumber exists, update it.
 * Otherwise, create a new one.
 */
export async function upsertOrganization(data: CreateOrganizationInput): Promise<UpsertOrganizationResult> {
  const res = await fetch(`${API_URL}/organizations/upsert`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to upsert organization');
  return res.json();
}

export async function updateOrganization(id: string, data: Partial<CreateOrganizationInput>): Promise<Organization> {
  const res = await fetch(`${API_URL}/organizations/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update organization');
  return res.json();
}

export async function deleteOrganization(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/organizations/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete organization');
}

// ==================== Charter Management ====================

export async function getOrganizationCharter(id: string): Promise<CharterSection[]> {
  const res = await fetch(`${API_URL}/organizations/${id}/charter`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch charter');
  return res.json();
}

export interface CreateCharterSectionInput {
  number: string;
  title: string;
  sortOrder?: number;
  memberTermDuration?: number;
}

export async function createCharterSection(organizationId: string, data: CreateCharterSectionInput): Promise<CharterSection> {
  const res = await fetch(`${API_URL}/organizations/${organizationId}/charter/sections`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create charter section');
  return res.json();
}

export async function updateCharterSection(sectionId: string, data: Partial<CreateCharterSectionInput>): Promise<CharterSection> {
  const res = await fetch(`${API_URL}/organizations/charter/sections/${sectionId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update charter section');
  return res.json();
}

export async function deleteCharterSection(sectionId: string): Promise<void> {
  const res = await fetch(`${API_URL}/organizations/charter/sections/${sectionId}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete charter section');
}

export interface CreateCharterArticleInput {
  number: string;
  content: string;
  sortOrder?: number;
  parentId?: string;
  subItems?: CreateCharterArticleInput[];
}

export async function createCharterArticle(sectionId: string, data: CreateCharterArticleInput): Promise<CharterArticle> {
  const res = await fetch(`${API_URL}/organizations/charter/sections/${sectionId}/articles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create charter article');
  return res.json();
}

export async function updateCharterArticle(articleId: string, data: Partial<CreateCharterArticleInput>): Promise<CharterArticle> {
  const res = await fetch(`${API_URL}/organizations/charter/articles/${articleId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update charter article');
  return res.json();
}

export async function deleteCharterArticle(articleId: string): Promise<void> {
  const res = await fetch(`${API_URL}/organizations/charter/articles/${articleId}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete charter article');
}

// ==================== Committee Member Management ====================

export async function getOrganizationCommittee(id: string): Promise<CommitteeMember[]> {
  const res = await fetch(`${API_URL}/organizations/${id}/committee`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch committee');
  return res.json();
}

export interface CreateCommitteeMemberInput {
  name: string;
  address?: string;
  phone?: string;
  position?: string;
  sortOrder?: number;
  appointmentDate?: string;
}

export async function createCommitteeMember(organizationId: string, data: CreateCommitteeMemberInput): Promise<CommitteeMember> {
  const res = await fetch(`${API_URL}/organizations/${organizationId}/committee`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create committee member');
  return res.json();
}

export async function updateCommitteeMember(memberId: string, data: Partial<CreateCommitteeMemberInput>): Promise<CommitteeMember> {
  const res = await fetch(`${API_URL}/organizations/committee/${memberId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update committee member');
  return res.json();
}

export async function deleteCommitteeMember(memberId: string): Promise<void> {
  const res = await fetch(`${API_URL}/organizations/committee/${memberId}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete committee member');
}

// ==================== Document & Folder Management ====================

export async function getOrganizationDocuments(organizationId: string, parentId?: string): Promise<OrganizationDocument[]> {
  const url = parentId
    ? `${API_URL}/organizations/${organizationId}/documents?parentId=${parentId}`
    : `${API_URL}/organizations/${organizationId}/documents`;

  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch organization documents');
  return res.json();
}

export function getOrganizationDocumentDownloadUrl(documentId: string): string {
  return `${API_URL}/organizations/documents/${documentId}/download`;
}

export interface CreateFolderInput {
  organizationId: string;
  name: string;
  parentId?: string;
}

export async function createFolder(data: CreateFolderInput): Promise<OrganizationDocument> {
  const res = await fetch(`${API_URL}/organizations/${data.organizationId}/folders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create folder');
  return res.json();
}

export interface UpdateFolderInput {
  name?: string;
  parentId?: string;
}

export async function updateFolder(folderId: string, data: UpdateFolderInput): Promise<OrganizationDocument> {
  const res = await fetch(`${API_URL}/organizations/folders/${folderId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update folder');
  return res.json();
}

export async function deleteFolder(folderId: string): Promise<void> {
  const res = await fetch(`${API_URL}/organizations/folders/${folderId}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete folder');
}

export async function moveDocument(documentId: string, newParentId?: string): Promise<OrganizationDocument> {
  const res = await fetch(`${API_URL}/organizations/documents/${documentId}/move`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ newParentId }),
  });
  if (!res.ok) throw new Error('Failed to move document');
  return res.json();
}

export async function deleteOrganizationDocument(documentId: string): Promise<void> {
  const res = await fetch(`${API_URL}/organizations/documents/${documentId}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete document');
}

// ==================== Logo Management ====================

export async function uploadOrganizationLogo(organizationId: string, file: File): Promise<Organization> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_URL}/organizations/${organizationId}/logo`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error('Failed to upload logo');
  return res.json();
}

/**
 * Upsert logo using registrationNumber as unique key.
 * Finds organization by registrationNumber and uploads/replaces logo.
 */
export async function upsertOrganizationLogo(registrationNumber: string, file: File): Promise<Organization> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('registrationNumber', registrationNumber);

  const res = await fetch(`${API_URL}/organizations/upsert-logo`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error('Failed to upsert logo');
  return res.json();
}

export function getOrganizationLogoUrl(organizationId: string, cacheBuster?: string): string {
  const url = `${API_URL}/organizations/${organizationId}/logo`;
  // ใช้ logoStoragePath หรือ timestamp เป็น cache-buster
  if (cacheBuster) {
    return `${url}?v=${encodeURIComponent(cacheBuster)}`;
  }
  return url;
}

export async function deleteOrganizationLogo(organizationId: string): Promise<Organization> {
  const res = await fetch(`${API_URL}/organizations/${organizationId}/logo`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete logo');
  return res.json();
}

// ==================== Document Upload ====================

export async function uploadOrganizationDocument(
  organizationId: string,
  file: File,
  parentId?: string
): Promise<OrganizationDocument> {
  const formData = new FormData();
  formData.append('file', file);
  if (parentId) {
    formData.append('parentId', parentId);
  }

  const res = await fetch(`${API_URL}/organizations/${organizationId}/documents`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error('Failed to upload document');
  return res.json();
}

// ==================== MetadataDoc CRUD (metadata_documents table) ====================

export async function getMetadataDocs(organizationId: string, category?: string): Promise<MetadataDoc[]> {
  const url = category
    ? `${API_URL}/organizations/${organizationId}/metadata-docs?category=${encodeURIComponent(category)}`
    : `${API_URL}/organizations/${organizationId}/metadata-docs`;

  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch metadata docs');
  return res.json();
}

export async function getMetadataDoc(docId: string): Promise<MetadataDoc> {
  const res = await fetch(`${API_URL}/organizations/metadata-docs/${docId}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch metadata doc');
  return res.json();
}

export async function uploadMetadataDoc(
  organizationId: string,
  file: File,
  name: string,
  category?: string
): Promise<MetadataDoc> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('name', name);
  if (category) {
    formData.append('category', category);
  }

  const res = await fetch(`${API_URL}/organizations/${organizationId}/metadata-docs`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error('Failed to upload metadata doc');
  return res.json();
}

export interface UpdateMetadataDocInput {
  name?: string;
  category?: string;
}

export async function updateMetadataDoc(docId: string, data: UpdateMetadataDocInput): Promise<MetadataDoc> {
  const res = await fetch(`${API_URL}/organizations/metadata-docs/${docId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update metadata doc');
  return res.json();
}

export async function deleteMetadataDoc(docId: string): Promise<void> {
  const res = await fetch(`${API_URL}/organizations/metadata-docs/${docId}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete metadata doc');
}

export function getMetadataDocDownloadUrl(docId: string): string {
  return `${API_URL}/organizations/metadata-docs/${docId}/download`;
}

// ==================== Utilities ====================

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
