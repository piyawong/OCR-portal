'use client';

import Link from 'next/link';
import { Building2, Mail, Phone, MapPin, FileText } from 'lucide-react';
import { MagicCard } from './ui/magic-card';
import type { Association } from '@/lib/api';

interface AssociationCardProps {
  association: Association;
}

export function AssociationCard({ association }: AssociationCardProps) {
  const documentCount = association.documents?.length || 0;

  return (
    <Link href={`/associations/${association.id}`}>
      <MagicCard
        className="cursor-pointer hover:border-primary/50 transition-colors"
        gradientColor="#3b82f6"
        gradientOpacity={0.15}
      >
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Building2 className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg text-foreground line-clamp-1">
                  {association.name}
                </h3>
                {association.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                    {association.description}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2 text-sm text-muted-foreground">
            {association.address && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 flex-shrink-0" />
                <span className="line-clamp-1">{association.address}</span>
              </div>
            )}
            {association.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 flex-shrink-0" />
                <span>{association.phone}</span>
              </div>
            )}
            {association.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 flex-shrink-0" />
                <span className="line-clamp-1">{association.email}</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-border">
            <div className="flex items-center gap-2 text-sm">
              <FileText className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">
                {documentCount} เอกสาร
              </span>
            </div>
            <span className="text-xs text-muted-foreground">
              {new Date(association.createdAt).toLocaleDateString('th-TH')}
            </span>
          </div>
        </div>
      </MagicCard>
    </Link>
  );
}
