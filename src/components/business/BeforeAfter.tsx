'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import Image from 'next/image';

/** Drag (or use arrow keys) to compare two images. */
export function BeforeAfter({ before, after, alt }: { before: string; after: string; alt: string }) {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const fromPointer = (e: PointerEvent<HTMLDivElement>) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: -5, ArrowRight: 5 }[e.key as 'ArrowLeft' | 'ArrowRight'];
    if (step) setPos((p) => Math.min(100, Math.max(0, p + step)));
    if (e.key === 'Home') setPos(0);
    if (e.key === 'End') setPos(100);
    if (step || e.key === 'Home' || e.key === 'End') e.preventDefault();
  };

  return (
    <div
      ref={box}
      className="relative aspect-[16/9] cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-[14px] bg-black"
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        fromPointer(e);
      }}
      onPointerMove={(e) => (dragging.current || e.pointerType === 'mouse') && fromPointer(e)}
      onPointerUp={() => (dragging.current = false)}
    >
      <Image src={after} alt={`${alt}, after`} fill sizes="(max-width: 1024px) 100vw, 640px" className="object-cover" draggable={false} />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Image src={before} alt={`${alt}, before`} fill sizes="(max-width: 1024px) 100vw, 640px" className="object-cover" draggable={false} />
      </div>

      <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[12px] text-white">Before</span>
      <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[12px] text-white">After</span>

      <div
        role="slider"
        tabIndex={0}
        aria-label="Compare before and after"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-valuetext={`${Math.round(pos)}% before`}
        onKeyDown={onKey}
        className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#a855f7]"
        style={{ left: `${pos}%` }}
      >
        <span className="absolute left-1/2 top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[13px] font-semibold text-black shadow-lg">
          ↔
        </span>
      </div>
    </div>
  );
}
