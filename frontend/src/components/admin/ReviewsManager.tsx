'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ExternalLink, MessageSquareQuote, Star, Trash2 } from 'lucide-react';

export interface AdminReview {
  id: string;
  productId: string;
  product: { id: string; title: string; slug: string } | null;
  authorName: string;
  headline?: string;
  rating: number;
  comment: string;
  images?: { url: string; publicId?: string }[];
  createdAt: string;
}

interface ReviewsManagerProps {
  reviews: AdminReview[];
  onRefresh: () => Promise<void>;
  onNotice: (notice: { type: 'ok' | 'err'; text: string } | null) => void;
}

export function ReviewsManager({
  reviews,
  onRefresh,
  onNotice,
}: ReviewsManagerProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(id: string) {
    if (!confirm('Delete this customer review?')) return;
    setDeletingId(id);
    onNotice(null);

    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        onNotice({
          type: 'err',
          text: data.message || 'Failed to delete review.',
        });
        return;
      }
      onNotice({ type: 'ok', text: 'Review deleted.' });
      await onRefresh();
    } catch {
      onNotice({ type: 'err', text: 'Network error while deleting review.' });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="rounded-2xl border border-border-soft bg-surface p-4 shadow-[var(--shadow-nav)] sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquareQuote className="h-5 w-5 text-brand-red" />
          <h2 className="font-display text-lg font-bold text-plum">
            Customer Reviews ({reviews.length})
          </h2>
        </div>
      </div>

      {reviews.length === 0 ? (
        <p className="rounded-xl bg-surface-muted p-6 text-center text-sm font-semibold text-ink-muted">
          No customer reviews submitted yet.
        </p>
      ) : (
        <div className="space-y-2.5">
          {reviews.map((rev) => {
            const dateLabel = rev.createdAt
              ? new Date(rev.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : '';

            return (
              <div
                key={rev.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-border-soft bg-surface-muted/50 p-3 sm:flex-row sm:items-start"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-plum">
                      {rev.authorName}
                    </span>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                      <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                      {rev.rating}.0
                    </span>
                    {rev.product?.slug ? (
                      <Link
                        href={`/products/${rev.product.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-plum hover:text-brand-red"
                      >
                        <span>{rev.product.title}</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    ) : null}
                    {dateLabel && (
                      <span className="text-[11px] font-medium text-ink-muted">
                        • {dateLabel}
                      </span>
                    )}
                  </div>

                  {rev.headline && (
                    <p className="text-xs font-bold text-plum">
                      {rev.headline}
                    </p>
                  )}

                  <p className="text-xs leading-relaxed text-ink-muted">
                    {rev.comment}
                  </p>

                  {rev.images && rev.images.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {rev.images.map((img, idx) => (
                        <a
                          key={`${img.url}-${idx}`}
                          href={img.url}
                          target="_blank"
                          rel="noreferrer"
                          className="block h-12 w-12 overflow-hidden rounded-lg border border-border-soft bg-white"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img.url}
                            alt={`Review photo ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={deletingId === rev.id}
                  onClick={() => handleDelete(rev.id)}
                  aria-label="Delete review"
                  className="inline-flex shrink-0 items-center gap-1 self-end rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50 sm:self-start"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{deletingId === rev.id ? 'Deleting...' : 'Delete'}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
