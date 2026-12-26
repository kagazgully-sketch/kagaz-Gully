'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  Camera,
  CheckCircle2,
  MessageSquarePlus,
  Star,
  X,
} from 'lucide-react';

export interface ReviewImageItem {
  url: string;
  publicId?: string;
}

export interface ProductReviewItem {
  id: string;
  productId: string;
  authorName: string;
  headline?: string;
  rating: number;
  comment: string;
  images?: ReviewImageItem[];
  createdAt: string;
}

export interface ReviewSummary {
  average: number;
  total: number;
  counts: Record<number, number>;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Needs work',
  2: 'Okay',
  3: 'Good',
  4: 'Very good',
  5: 'Loved it!',
};

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'KG'
  );
}

export function ProductReviewsSection({
  productId,
  productTitle,
  fallbackRating = 4.9,
  fallbackCount = 0,
}: {
  productId: string;
  productTitle: string;
  fallbackRating?: number;
  fallbackCount?: number;
}) {
  const [reviews, setReviews] = useState<ProductReviewItem[]>([]);
  const [summary, setSummary] = useState<ReviewSummary>({
    average: fallbackCount > 0 ? fallbackRating : 0,
    total: fallbackCount,
    counts: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [authorName, setAuthorName] = useState('');
  const [headline, setHeadline] = useState('');
  const [comment, setComment] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<
    { file: File; preview: string }[]
  >([]);
  const [submitting, setSubmitting] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (fallbackCount === 0) {
      setLoading(false);
      return;
    }
    let active = true;
    async function load() {
      try {
        const res = await fetch(`/api/reviews/product/${productId}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        if (Array.isArray(data.reviews)) setReviews(data.reviews);
        if (data.summary) setSummary(data.summary);
      } catch {
        // Keep fallback
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [productId, fallbackCount]);

  function handleSelectImages(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    const remaining = Math.max(0, 3 - selectedFiles.length);
    const next = files.slice(0, remaining).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setSelectedFiles((prev) => [...prev, ...next]);
  }

  function removeSelectedImage(idx: number) {
    setSelectedFiles((prev) => {
      const target = prev[idx];
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((_, i) => i !== idx);
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const fd = new FormData();
      fd.append('productId', productId);
      fd.append('authorName', authorName);
      fd.append('headline', headline);
      fd.append('rating', String(rating));
      fd.append('comment', comment);
      for (const item of selectedFiles) {
        fd.append('images', item.file);
      }

      const res = await fetch('/api/reviews', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: 'err',
          text: data.message || 'Could not submit review.',
        });
        return;
      }

      if (data.review) {
        setReviews((prev) => [data.review, ...prev]);
      }
      if (data.summary) {
        setSummary(data.summary);
      }
      selectedFiles.forEach((f) => URL.revokeObjectURL(f.preview));
      setSelectedFiles([]);
      setAuthorName('');
      setHeadline('');
      setComment('');
      setRating(5);
      setFormOpen(false);
      setFeedback({
        type: 'ok',
        text: 'Thank you! Your review is now live.',
      });
    } catch {
      setFeedback({
        type: 'err',
        text: 'Network error while submitting review.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  const displayAverage =
    summary.total > 0 ? summary.average.toFixed(1) : '0.0';
  const displayRatingInt = Math.round(
    summary.total > 0 ? summary.average : 0
  );

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="mt-12 border-t border-border-soft/70 pt-8 sm:mt-14 sm:pt-10"
    >
      {/* Header Row */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            id="reviews-heading"
            className="font-display text-2xl font-bold tracking-tight text-plum sm:text-3xl"
          >
            Parent Reviews
          </h2>
          <p className="mt-1 text-sm font-medium text-ink-muted">
            Real feedback from families playing with {productTitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormOpen((o) => !o);
            setFeedback(null);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-transform hover:scale-[1.02] hover:bg-brand-red-hover"
        >
          {formOpen ? (
            <>
              <X className="h-4 w-4" />
              <span>Close form</span>
            </>
          ) : (
            <>
              <MessageSquarePlus className="h-4 w-4" />
              <span>Write a Review</span>
            </>
          )}
        </button>
      </div>

      {feedback && (
        <div
          className={`mb-5 flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-bold ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Write a Review Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="mb-7 rounded-3xl border border-border-soft bg-surface p-5 shadow-[var(--shadow-nav)] sm:p-6"
        >
          <h3 className="mb-4 font-display text-lg font-bold text-plum">
            Share your experience
          </h3>

          <div className="space-y-4">
            {/* Star Picker */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-plum">
                Your Rating *
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= (hoverRating || rating);
                    return (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-0.5 transition-transform hover:scale-110"
                      >
                        <Star
                          className={`h-7 w-7 ${
                            active
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-border-soft'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                  {RATING_LABELS[hoverRating || rating]}
                </span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-plum">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2.5 text-sm font-semibold text-plum outline-none focus:border-brand-red"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-plum">
                  Review Title (Optional)
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Kept my 4-year-old busy!"
                  className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2.5 text-sm font-semibold text-plum outline-none focus:border-brand-red"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-plum">
                Your Review *
              </label>
              <textarea
                rows={3}
                required
                maxLength={1000}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell other parents what your child loved most..."
                className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2.5 text-sm font-semibold text-plum outline-none focus:border-brand-red"
              />
            </div>

            {/* Optional Photo Upload */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-plum">
                Add Photos (Optional, up to 3)
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                {selectedFiles.map((item, idx) => (
                  <div
                    key={item.preview}
                    className="relative h-16 w-16 overflow-hidden rounded-xl border border-border-soft bg-surface-muted"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.preview}
                      alt={`Upload preview ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeSelectedImage(idx)}
                      aria-label="Remove photo"
                      className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white hover:bg-brand-red"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}

                {selectedFiles.length < 3 && (
                  <label className="inline-flex h-16 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-plum/30 bg-surface-muted px-4 text-xs font-bold text-plum transition-colors hover:border-brand-red hover:text-brand-red">
                    <Camera className="h-4 w-4" />
                    <span>Add photo</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={handleSelectImages}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-brand-red px-6 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-brand-red-hover disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Summary + Reviews Layout */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Rating Breakdown Card */}
        <div className="rounded-3xl border border-border-soft bg-surface p-5 shadow-2xs lg:col-span-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#FFF3E0] text-plum">
              <span className="font-display text-2xl font-extrabold leading-none">
                {displayAverage}
              </span>
              <span className="mt-0.5 text-[10px] font-bold text-ink-muted">
                out of 5
              </span>
            </div>
            <div>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s <= displayRatingInt
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-border-soft'
                    }`}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs font-bold text-ink-muted">
                {summary.total > 0
                  ? `${summary.total} customer ${summary.total === 1 ? 'review' : 'reviews'}`
                  : 'Be the first to review'}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-1.5">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = summary.counts[star] || 0;
              const pct =
                summary.total > 0 ? Math.round((count / summary.total) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-2 text-xs">
                  <span className="w-7 font-bold text-plum">{star} ★</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-amber-400 transition-all duration-300"
                    />
                  </div>
                  <span className="w-7 text-right font-semibold text-ink-muted">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Review Cards */}
        <div className="lg:col-span-8">
          {loading ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse rounded-2xl border border-border-soft bg-surface/60"
                />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border-soft bg-surface/70 p-8 text-center">
              <p className="font-display text-lg font-bold text-plum">
                No reviews yet
              </p>
              <p className="mt-1 max-w-sm text-sm font-medium text-ink-muted">
                Have you printed and played this pack with your little one? Share
                your thoughts!
              </p>
            </div>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2">
              {reviews.map((rev) => {
                const dateStr = rev.createdAt
                  ? new Date(rev.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })
                  : '';

                return (
                  <article
                    key={rev.id}
                    className="flex flex-col justify-between rounded-2xl border border-border-soft bg-surface p-4 shadow-2xs transition-shadow hover:shadow-sm"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FBE0DF] font-display text-xs font-extrabold text-[#9C2B27]">
                            {getInitials(rev.authorName)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-plum">
                              {rev.authorName}
                            </p>
                            {dateStr && (
                              <p className="text-[11px] font-medium text-ink-muted">
                                {dateStr}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5 pt-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`h-3.5 w-3.5 ${
                                s <= rev.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-border-soft'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      {rev.headline && (
                        <h3 className="mt-3 text-sm font-bold text-plum">
                          {rev.headline}
                        </h3>
                      )}

                      <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                        {rev.comment}
                      </p>

                      {rev.images && rev.images.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {rev.images.map((img, i) => (
                            <button
                              key={`${img.url}-${i}`}
                              type="button"
                              onClick={() => setLightboxUrl(img.url)}
                              aria-label="View review photo"
                              className="relative h-16 w-16 overflow-hidden rounded-xl border border-border-soft bg-surface-muted transition-transform hover:scale-105"
                            >
                              <Image
                                src={img.url}
                                alt={`Review photo by ${rev.authorName}`}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Review Photo Lightbox */}
      {lightboxUrl && (
        <div
          data-scroll-lock="true"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-[120] flex items-center justify-center touch-none overscroll-none bg-black/80 p-4 backdrop-blur-xs"
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            aria-label="Close photo"
            className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-plum shadow-md hover:bg-white"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative h-[75vh] w-full max-w-xl overflow-hidden rounded-2xl bg-black/40"
          >
            <Image
              src={lightboxUrl}
              alt="Customer review photo"
              fill
              sizes="90vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
