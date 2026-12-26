'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Loader2, Search, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface SearchResult {
  id: string;
  title: string;
  category: string;
  price?: number;
  href: string;
}

interface SearchResponse {
  success: boolean;
  query: string;
  results: SearchResult[];
}

export function NavbarSearch({
  variant = 'icon',
}: {
  variant?: 'icon' | 'bar';
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setSearched(false);
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await apiFetch<SearchResponse>(
          `/search?q=${encodeURIComponent(trimmed)}`
        );
        setResults(data.results || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
        setSearched(true);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  function handleClose() {
    setIsOpen(false);
    setQuery('');
    setResults([]);
    setSearched(false);
  }

  const showDropdown =
    (variant === 'bar' || isOpen) && query.trim().length > 0;

  return (
    <div
      ref={containerRef}
      className={`relative flex items-center ${variant === 'bar' ? 'w-full' : ''}`}
    >
      {variant === 'bar' ? (
        <div className="flex w-full items-center gap-1.5 rounded-full border border-white/60 bg-white/95 px-3 py-1.5 shadow-[0_2px_10px_rgba(61,6,41,0.12)]">
          <Search className="h-3.5 w-3.5 shrink-0 text-plum/65" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            placeholder="Search packs..."
            aria-label="Search packs and stories"
            maxLength={80}
            className="w-full min-w-0 bg-transparent text-xs font-semibold text-plum placeholder:text-ink-muted/75 focus:outline-none"
          />
          {loading ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-plum" />
          ) : query.length > 0 ? (
            <button
              type="button"
              onClick={handleClose}
              aria-label="Clear search"
              className="rounded-full p-0.5 text-ink-muted transition-colors hover:text-brand-red"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      ) : !isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open search"
          className="rounded-full p-1.5 text-plum transition-colors hover:bg-surface-muted hover:text-brand-red"
        >
          <Search className="h-5 w-5 stroke-[2.2]" />
        </button>
      ) : (
        <div className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-muted px-2.5 py-1.5 transition-all duration-200 w-44 sm:w-64">
          <Search className="h-4 w-4 shrink-0 text-ink-muted" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search packs, news..."
            aria-label="Global search"
            maxLength={80}
            className="w-full bg-transparent text-sm font-medium text-plum placeholder:text-ink-muted/70 focus:outline-none"
          />
          {loading ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-plum" />
          ) : (
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close search"
              className="rounded-full p-0.5 text-ink-muted transition-colors hover:text-brand-red"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {showDropdown && (
        <div
          className={`absolute top-full z-50 mt-2 overflow-hidden rounded-2xl border border-border-soft bg-surface shadow-[var(--shadow-nav)] ${
            variant === 'bar' ? 'inset-x-0 w-full' : 'right-0 w-72 sm:w-80'
          }`}
        >
          {loading && !searched ? (
            <p className="px-4 py-3 text-xs font-semibold text-ink-muted">
              Searching...
            </p>
          ) : results.length > 0 ? (
            <ul className="max-h-72 divide-y divide-border-soft overflow-y-auto">
              {results.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={handleClose}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-surface-muted"
                  >
                    <span className="font-bold text-plum line-clamp-1">
                      {item.title}
                    </span>
                    <span className="shrink-0 rounded-full bg-page px-2 py-0.5 text-[11px] font-bold capitalize text-ink-muted">
                      {item.category.replace('-', ' ')}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : searched ? (
            <p className="px-4 py-3 text-xs font-semibold text-ink-muted">
              No results found for &ldquo;{query.trim()}&rdquo;
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
