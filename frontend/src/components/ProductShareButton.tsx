'use client';

import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';

export function ProductShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard && url) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }
    } catch {
      // User cancelled share
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label="Share product"
      className="flex h-9 w-9 items-center justify-center rounded-full border border-border-soft bg-surface text-plum/75 transition-all hover:scale-105 hover:text-brand-red active:scale-95"
    >
      {copied ? (
        <Check className="h-4 w-4 text-emerald-600" />
      ) : (
        <Share2 className="h-4 w-4" />
      )}
    </button>
  );
}
