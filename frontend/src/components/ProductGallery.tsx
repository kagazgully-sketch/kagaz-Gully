'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';

export function ProductGallery({
  title,
  images,
}: {
  title: string;
  images: string[];
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const safeImages = images.filter(Boolean);
  const current = safeImages[activeIdx] || safeImages[0] || '';

  if (!current) return null;

  function prevImage() {
    setActiveIdx((prev) => (prev - 1 + safeImages.length) % safeImages.length);
  }

  function nextImage() {
    setActiveIdx((prev) => (prev + 1) % safeImages.length);
  }

  function handleTouchStart(e: React.TouchEvent<HTMLDivElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null || safeImages.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(diff) < 35) return;
    if (diff > 0) {
      nextImage();
    } else {
      prevImage();
    }
  }

  return (
    <>
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:gap-3">
        {/* Desktop/Tablet Thumbnail Rail (left side, hidden on mobile) */}
        {safeImages.length > 1 && (
          <div className="hidden max-h-[540px] w-[76px] shrink-0 flex-col gap-2.5 overflow-y-auto sm:flex">
            {safeImages.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`View ${title} image ${idx + 1}`}
                className={`relative aspect-[4/5] w-full shrink-0 overflow-hidden rounded-xl border-2 bg-surface transition-all ${
                  idx === activeIdx
                    ? 'border-brand-red ring-2 ring-brand-red/20'
                    : 'border-border-soft opacity-80 hover:opacity-100'
                }`}
              >
                <Image
                  src={src}
                  alt={`${title} preview ${idx + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Main 4:5 Image (Swipeable on mobile) */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative aspect-[4/5] w-full flex-1 touch-pan-y overflow-hidden rounded-3xl border border-border-soft bg-surface shadow-[var(--shadow-nav)]"
        >
          <Image
            src={current}
            alt={title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 48vw"
            className="object-cover"
          />

          {/* Mobile Counter Pill */}
          {safeImages.length > 1 && (
            <span className="absolute bottom-3 left-3 rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs sm:hidden">
              {activeIdx + 1} / {safeImages.length}
            </span>
          )}

          {/* Mobile Pagination Dots (compact overlay inside image) */}
          {safeImages.length > 1 && (
            <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-black/40 px-2 py-1 backdrop-blur-xs sm:hidden">
              {safeImages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Go to image ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activeIdx
                      ? 'w-3.5 bg-white'
                      : 'w-1.5 bg-white/55'
                  }`}
                />
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Zoom image"
            className="absolute right-3 bottom-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 text-plum shadow-sm backdrop-blur-xs transition-transform hover:scale-105 hover:bg-white"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} image preview`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close preview"
            className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-plum shadow-md hover:bg-white"
          >
            <X className="h-5 w-5" />
          </button>

          {safeImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                aria-label="Previous image"
                className="absolute left-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-plum shadow-md hover:bg-white sm:left-6"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                aria-label="Next image"
                className="absolute right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-plum shadow-md hover:bg-white sm:right-6"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative aspect-[4/5] max-h-[88vh] w-full max-w-lg overflow-hidden rounded-2xl bg-surface shadow-2xl"
          >
            <Image
              src={current}
              alt={title}
              fill
              sizes="90vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
