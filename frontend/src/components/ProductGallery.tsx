'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';

export function ProductGallery({
  title,
  images,
}: {
  title: string;
  images: string[];
}) {
  const [mounted, setMounted] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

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

      {/* Lightbox Modal (portaled to document.body so it always sits above Navbar, Dock & AI) */}
      {mounted &&
        lightboxOpen &&
        createPortal(
          <div
            data-scroll-lock="true"
            role="dialog"
            aria-modal="true"
            aria-label={`${title} image preview`}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[140] flex flex-col items-center justify-center overscroll-none bg-black/88 p-4 backdrop-blur-sm"
          >
            {/* Top Bar: Counter + Close (X) */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))]"
            >
              {safeImages.length > 1 ? (
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs">
                  {activeIdx + 1} / {safeImages.length}
                </span>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close preview"
                className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-white text-plum shadow-lg transition-transform active:scale-95 hover:bg-page"
              >
                <X className="h-5 w-5 stroke-[2.4]" />
              </button>
            </div>

            {safeImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    prevImage();
                  }}
                  aria-label="Previous image"
                  className="fixed left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-plum shadow-lg transition-transform active:scale-95 hover:bg-white sm:left-6"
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
                  className="fixed right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-plum shadow-lg transition-transform active:scale-95 hover:bg-white sm:right-6"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <div
              onClick={(e) => e.stopPropagation()}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative z-10 aspect-[4/5] max-h-[82vh] w-full max-w-lg touch-pan-y overflow-hidden rounded-2xl bg-surface shadow-2xl"
            >
              <Image
                src={current}
                alt={title}
                fill
                sizes="92vw"
                className="select-none object-contain"
              />
            </div>

            {safeImages.length > 1 && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="relative z-20 mt-4 flex items-center gap-2"
              >
                {safeImages.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveIdx(i)}
                    aria-label={`View image ${i + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      i === activeIdx ? 'w-6 bg-white' : 'w-2 bg-white/45'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  );
}
