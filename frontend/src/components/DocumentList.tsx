'use client';

import { FileText, Download, Calendar, HardDrive } from 'lucide-react';
import { MagicCard } from './ui/magic-card';
import type { Document } from '@/lib/api';
import { formatFileSize, getDownloadUrl } from '@/lib/api';

interface DocumentListProps {
  documents: Document[];
}

export function DocumentList({ documents }: DocumentListProps) {
  if (documents.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">ยังไม่มีเอกสาร</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {documents.map((doc) => (
        <MagicCard
          key={doc.id}
          className="hover:border-primary/50 transition-colors"
          gradientColor="#10b981"
          gradientOpacity={0.1}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-red-500/10">
                <FileText className="h-8 w-8 text-red-500" />
              </div>
              <div>
                <h4 className="font-medium text-foreground">{doc.name}</h4>
                {doc.description && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {doc.description}
                  </p>
                )}
                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <HardDrive className="h-3 w-3" />
                    {formatFileSize(doc.size)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(doc.createdAt).toLocaleDateString('th-TH')}
                  </span>
                </div>
              </div>
            </div>

            <a
              href={getDownloadUrl(doc.id)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <Download className="h-4 w-4" />
              <span className="text-sm font-medium">Download</span>
            </a>
          </div>
        </MagicCard>
      ))}
    </div>
  );
}
