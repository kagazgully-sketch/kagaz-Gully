'use client';

import { useRef, useState } from 'react';
import { ProductCard, type ProductCardItem } from './ProductCard';

export function ProductCarousel({ products }: { products: ProductCardItem[] }) {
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
      className={`flex gap-4 overflow-x-auto pb-2 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {products.map((product) => (
        <div
          key={product.id}
          className="flex w-[78vw] max-w-[300px] shrink-0 sm:w-[290px] lg:w-[295px]"
        >
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}
