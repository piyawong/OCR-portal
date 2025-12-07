const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface Association {
  id: string;
  name: string;
  description?: string;
  address?: string;
  phone?: string;
  email?: string;
  documents: Document[];
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: string;
  name: string;
  originalName: string;
  description?: string;
  storagePath: string;
  mimeType: string;
  size: number;
  extractedText?: string;
  associationId: string;
  association?: Association;
  createdAt: string;
  updatedAt: string;
}

export async function getAssociations(search?: string): Promise<Association[]> {
  const url = search
    ? `${API_URL}/associations?search=${encodeURIComponent(search)}`
    : `${API_URL}/associations`;

  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch associations');
  return res.json();
}

export async function getAssociation(id: string): Promise<Association> {
  const res = await fetch(`${API_URL}/associations/${id}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch association');
  return res.json();
}

export async function getDocuments(associationId?: string): Promise<Document[]> {
  const url = associationId
    ? `${API_URL}/documents?associationId=${associationId}`
    : `${API_URL}/documents`;

  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch documents');
  return res.json();
}

export function getDownloadUrl(documentId: string): string {
  return `${API_URL}/documents/${documentId}/download`;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
