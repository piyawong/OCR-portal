'use client';

import { useState, FormEvent } from 'react';
import { Search } from 'lucide-react';
import { ShimmerButton } from './ui/shimmer-button';

interface SearchFormProps {
  onSearch: (query: string) => void;
  initialQuery?: string;
}

export function SearchForm({ onSearch, initialQuery = '' }: SearchFormProps) {
  const [query, setQuery] = useState(initialQuery);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาสมาคม..."
            className="w-full h-12 pl-12 pr-4 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          />
        </div>
        <ShimmerButton
          type="submit"
          shimmerColor="#60a5fa"
          shimmerSize="0.05em"
          background="rgba(37, 99, 235, 1)"
          borderRadius="12px"
          className="px-8"
        >
          <span className="text-sm font-medium">ค้นหา</span>
        </ShimmerButton>
      </div>
    </form>
  );
}
