'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export interface ActivityPackItem {
  id: string;
  title: string;
  slug: string;
  imageUrl: string;
  href: string;
  price?: number;
  ageGroup?: string;
}

interface PacksCarouselProps {
  packs: ActivityPackItem[];
}

export function PacksCarousel({ packs }: PacksCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragState = useRef({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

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

    if (Math.abs(walk) > 6) {
      dragState.current.moved = true;
    }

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
    <div
      ref={trackRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={stopDragging}
      onMouseLeave={stopDragging}
      onClickCapture={handleClickCapture}
      className={`flex gap-5 overflow-x-auto pb-2 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {packs.map((pack) => (
        <Link
          key={pack.id}
          href={pack.href}
          draggable={false}
          aria-label={pack.title}
          className="group relative aspect-[16/9] w-[280px] shrink-0 overflow-hidden rounded-2xl border border-border-soft bg-surface shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md sm:w-[360px] lg:w-[400px]"
        >
          <Image
            src={pack.imageUrl}
            alt={pack.title}
            fill
            draggable={false}
            sizes="(max-width: 640px) 280px, (max-width: 1024px) 360px, 400px"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>
      ))}
    </div>
  );
}
