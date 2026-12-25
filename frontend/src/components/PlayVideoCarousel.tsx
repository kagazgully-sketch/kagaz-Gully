'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import { useCart } from './CartProvider';

export interface PlayVideoItem {
  id: string;
  title: string;
  videoUrl: string;
  thumbnailUrl: string;
  productId: string;
  productTitle: string;
  productSlug: string;
  productPrice: number;
  productMrp: number;
  productImageUrl: string;
  productHref: string;
}

function VideoCard({ item }: { item: PlayVideoItem }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  function handleMouseEnter() {
    videoRef.current?.play().catch(() => {});
  }

  function handleMouseLeave() {
    videoRef.current?.pause();
  }

  function handleVideoClick() {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }

  function handleAddToCart(e: React.MouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    addToCart(
      {
        id: item.productId,
        title: item.productTitle,
        slug: item.productSlug,
        price: item.productPrice,
        mrp: item.productMrp,
        imageUrl: item.productImageUrl,
        href: item.productHref,
      },
      e.currentTarget
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group relative aspect-[9/15] w-[220px] shrink-0 overflow-hidden rounded-2xl border border-border-soft bg-black shadow-xs sm:w-[250px] lg:w-[270px]"
    >
      {/* Video Starting Frame — Plays on Hover */}
      <video
        ref={videoRef}
        src={`${item.videoUrl}#t=0.1`}
        poster={item.thumbnailUrl || undefined}
        loop
        muted
        playsInline
        preload="none"
        onClick={handleVideoClick}
        className="h-full w-full cursor-pointer object-cover"
      />

      {/* Bottom Floating Product Link Bar */}
      <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2 rounded-xl bg-black/75 p-2 text-white backdrop-blur-md">
        <Link
          href={item.productHref}
          className="flex min-w-0 flex-1 items-center gap-2"
        >
          {item.productImageUrl && (
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-white/10">
              <Image
                src={item.productImageUrl}
                alt={item.productTitle}
                fill
                sizes="36px"
                className="object-cover"
              />
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">
              {item.productTitle}
            </p>
            <p className="text-[11px] font-semibold text-white/85">
              ₹{item.productPrice}
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={handleAddToCart}
          aria-label={`Add ${item.productTitle} to cart`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/15"
        >
          {added ? (
            <Check className="h-4 w-4 text-emerald-400" />
          ) : (
            <ShoppingBag className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}

export function PlayVideoCarousel({ videos }: { videos: PlayVideoItem[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragState = useRef({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  function scrollByDir(dir: -1 | 1) {
    trackRef.current?.scrollBy({ left: dir * 300, behavior: 'smooth' });
  }

  function handleMouseDown(e: React.MouseEvent<HTMLDivElement>) {
    const el = trackRef.current;
    if (!el) return;
    dragState.current = {
      active: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  }

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = trackRef.current;
    if (!el || !dragState.current.active) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = x - dragState.current.startX;
    if (Math.abs(walk) > 6) dragState.current.moved = true;
    el.scrollLeft = dragState.current.scrollLeft - walk * 1.2;
  }

  function stopDragging() {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    setIsDragging(false);
  }

  function handleClickCapture(e: React.MouseEvent<HTMLDivElement>) {
    if (dragState.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragState.current.moved = false;
    }
  }

  return (
    <section
      aria-labelledby="see-packs-play-heading"
      className="mx-auto max-w-7xl py-10 sm:py-14"
    >
      <div className="mb-6 flex items-center justify-between gap-2">
        <h2
          id="see-packs-play-heading"
          className="font-display whitespace-nowrap text-3xl font-bold tracking-[-0.03em] text-plum sm:text-4xl lg:text-[44px]"
        >
          See the packs in play
        </h2>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => scrollByDir(-1)}
            aria-label="Previous videos"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-border-soft bg-surface text-plum shadow-2xs transition-colors hover:bg-surface-muted hover:text-brand-red sm:h-9 sm:w-9 sm:rounded-xl"
          >
            <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByDir(1)}
            aria-label="Next videos"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-border-soft bg-surface text-plum shadow-2xs transition-colors hover:bg-surface-muted hover:text-brand-red sm:h-9 sm:w-9 sm:rounded-xl"
          >
            <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDragging}
        onMouseLeave={stopDragging}
        onClickCapture={handleClickCapture}
        className={`flex gap-4 overflow-x-auto pb-2 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {videos.map((item) => (
          <VideoCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
