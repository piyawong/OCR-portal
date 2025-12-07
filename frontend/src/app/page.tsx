'use client';

import { useState, useEffect, useCallback } from 'react';
import { Search, FileText, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { getAssociations, type Association } from '@/lib/api';

export default function Home() {
  const [associations, setAssociations] = useState<Association[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const fetchAssociations = useCallback(async (search?: string) => {
    try {
      setLoading(true);
      const data = await getAssociations(search);
      setAssociations(data);
    } catch {
      setAssociations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssociations();
  }, [fetchAssociations]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAssociations(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, fetchAssociations]);

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <div className="max-w-3xl mx-auto px-6 py-16">
        {/* Header */}
        <header className="mb-12">
          <h1 className="text-3xl font-semibold text-[var(--foreground)] tracking-tight">
            เอกสารสมาคม
          </h1>
          <p className="text-[var(--muted-foreground)] mt-2">
            ค้นหาและดาวน์โหลดเอกสาร
          </p>
        </header>

        {/* Search */}
        <div className="relative mb-10">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาสมาคม..."
            className="w-full h-12 pl-11 pr-4 rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 focus:border-[var(--accent)] transition-all"
          />
        </div>

        {/* List */}
        <div className="space-y-2">
          {loading ? (
            [...Array(5)].map((_, i) => (
              <div
                key={i}
                className="h-16 rounded-xl bg-[var(--muted)] animate-pulse"
              />
            ))
          ) : associations.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-[var(--muted-foreground)]">
                {query ? 'ไม่พบสมาคมที่ค้นหา' : 'ยังไม่มีข้อมูลสมาคม'}
              </p>
            </div>
          ) : (
            associations.map((association) => (
              <Link
                key={association.id}
                href={`/associations/${association.id}`}
                className="group flex items-center justify-between p-4 rounded-xl border border-transparent hover:border-[var(--border)] hover:bg-[var(--muted)]/50 transition-all"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-[var(--muted)] flex items-center justify-center flex-shrink-0">
                    <span className="text-lg font-medium text-[var(--foreground)]">
                      {association.name.charAt(0)}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-medium text-[var(--foreground)] truncate">
                      {association.name}
                    </h3>
                    <div className="flex items-center gap-1 text-sm text-[var(--muted-foreground)]">
                      <FileText className="h-3 w-3" />
                      <span>{association.documents?.length || 0} เอกสาร</span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[var(--muted-foreground)] group-hover:text-[var(--foreground)] transition-colors flex-shrink-0" />
              </Link>
            ))
          )}
        </div>

        {/* Footer */}
        {!loading && associations.length > 0 && (
          <p className="text-center text-sm text-[var(--muted-foreground)] mt-8">
            {associations.length} สมาคม
          </p>
        )}
      </div>
    </main>
  );
}
