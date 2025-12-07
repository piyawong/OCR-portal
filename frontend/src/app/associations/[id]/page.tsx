'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, FileText, MapPin, Phone, Mail } from 'lucide-react';
import { getAssociation, getDownloadUrl, formatFileSize, type Association } from '@/lib/api';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function AssociationDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const [association, setAssociation] = useState<Association | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssociation = async () => {
      try {
        setLoading(true);
        const data = await getAssociation(id);
        setAssociation(data);
      } catch {
        setAssociation(null);
      } finally {
        setLoading(false);
      }
    };
    fetchAssociation();
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[var(--background)]">
        <div className="max-w-3xl mx-auto px-6 py-16">
          <div className="h-6 w-24 bg-[var(--muted)] rounded animate-pulse mb-12" />
          <div className="h-8 w-64 bg-[var(--muted)] rounded animate-pulse mb-4" />
          <div className="h-4 w-48 bg-[var(--muted)] rounded animate-pulse mb-12" />
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 bg-[var(--muted)] rounded-xl animate-pulse" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (!association) {
    return (
      <main className="min-h-screen bg-[var(--background)]">
        <div className="max-w-3xl mx-auto px-6 py-16 text-center">
          <p className="text-[var(--muted-foreground)] mb-4">ไม่พบข้อมูลสมาคม</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[var(--accent)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            กลับหน้าหลัก
          </Link>
        </div>
      </main>
    );
  }

  const documents = association.documents || [];
  const hasContactInfo = association.address || association.phone || association.email;

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <div className="max-w-3xl mx-auto px-6 py-16">
        {/* Back */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors mb-12"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับ
        </Link>

        {/* Header */}
        <header className="mb-10">
          <h1 className="text-2xl font-semibold text-[var(--foreground)] tracking-tight mb-2">
            {association.name}
          </h1>
          {association.description && (
            <p className="text-[var(--muted-foreground)]">
              {association.description}
            </p>
          )}
        </header>

        {/* Contact Info */}
        {hasContactInfo && (
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--muted-foreground)] mb-10 pb-10 border-b border-[var(--border)]">
            {association.address && (
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {association.address}
              </span>
            )}
            {association.phone && (
              <span className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                {association.phone}
              </span>
            )}
            {association.email && (
              <span className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                {association.email}
              </span>
            )}
          </div>
        )}

        {/* Documents */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-medium text-[var(--foreground)]">
              เอกสาร
            </h2>
            <span className="text-sm text-[var(--muted-foreground)]">
              {documents.length} รายการ
            </span>
          </div>

          {documents.length === 0 ? (
            <div className="text-center py-12 rounded-xl border border-dashed border-[var(--border)]">
              <FileText className="h-8 w-8 mx-auto text-[var(--muted-foreground)] mb-3" />
              <p className="text-sm text-[var(--muted-foreground)]">ยังไม่มีเอกสาร</p>
            </div>
          ) : (
            <div className="space-y-2">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="group flex items-center justify-between p-4 rounded-xl border border-[var(--border)] hover:border-[var(--muted-foreground)]/30 transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-red-50 dark:bg-red-500/10 flex items-center justify-center flex-shrink-0">
                      <FileText className="h-5 w-5 text-red-500" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-medium text-[var(--foreground)] truncate">
                        {doc.name}
                      </h3>
                      <p className="text-sm text-[var(--muted-foreground)]">
                        {formatFileSize(doc.size)}
                      </p>
                    </div>
                  </div>
                  <a
                    href={getDownloadUrl(doc.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-[var(--foreground)] bg-[var(--muted)] hover:bg-[var(--border)] transition-colors flex-shrink-0"
                  >
                    <Download className="h-4 w-4" />
                    <span className="hidden sm:inline">ดาวน์โหลด</span>
                  </a>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
