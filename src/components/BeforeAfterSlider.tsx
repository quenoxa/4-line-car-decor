"use client";

import { useCallback, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";

interface BeforeAfterSliderProps {
  beforeUrl: string;
  afterUrl: string;
  title: string;
}

export function BeforeAfterSlider({ beforeUrl, afterUrl, title }: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
  }, []);

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label={`Before and after comparison for ${title}`}
      aria-valuemin={4}
      aria-valuemax={96}
      aria-valuenow={Math.round(position)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") setPosition((p) => Math.max(4, p - 4));
        if (e.key === "ArrowRight") setPosition((p) => Math.min(96, p + 4));
      }}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (draggingRef.current) {
          updateFromClientX(e.clientX);
        }
      }}
      onPointerUp={() => {
        draggingRef.current = false;
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
      className="relative aspect-[4/3] w-full select-none overflow-hidden bg-[#080B12] cursor-ew-resize touch-none focus:outline-none focus-visible:ring-1 focus-visible:ring-[#0035AD]"
    >
      <img
        src={afterUrl}
        alt={`${title} — After customization`}
        className="absolute inset-0 h-full w-full object-cover pointer-events-none"
      />
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeUrl}
          alt={`${title} — Before customization`}
          className="h-full w-full object-cover"
        />
      </div>

      <span className="pointer-events-none absolute top-4 left-4 bg-[#080B12]/80 px-2.5 py-1 text-[10px] tracking-[0.2em] uppercase text-[#FFFFFF]">
        Before
      </span>
      <span className="pointer-events-none absolute top-4 right-4 bg-[#0035AD] px-2.5 py-1 text-[10px] tracking-[0.2em] uppercase text-[#FFFFFF]">
        After
      </span>

      <div
        className="pointer-events-none absolute inset-y-0 w-[1.5px] bg-[#FFFFFF]"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center bg-[#FFFFFF] text-[#080B12]">
          <MoveHorizontal className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}
