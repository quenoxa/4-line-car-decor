"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, MessageCircle, X } from "lucide-react";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import type { GalleryItem } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface GalleryLightboxProps {
  items: GalleryItem[];
  activeIndex: number | null;
  whatsappNumber: string;
  onClose: () => void;
  onSelectIndex: (idx: number) => void;
}

export function GalleryLightbox({
  items,
  activeIndex,
  whatsappNumber,
  onClose,
  onSelectIndex,
}: GalleryLightboxProps) {
  const item = activeIndex !== null ? items[activeIndex] ?? null : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && items.length > 1) {
        onSelectIndex((activeIndex - 1 + items.length) % items.length);
      }
      if (e.key === "ArrowRight" && items.length > 1) {
        onSelectIndex((activeIndex + 1) % items.length);
      }
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [activeIndex, items.length, onClose, onSelectIndex]);

  return (
    <AnimatePresence>
      {item && activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#080B12]/95 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="absolute top-5 right-5 z-10 flex h-10 w-10 items-center justify-center text-[#FFFFFF]/80 hover:text-[#F4E11B] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => onSelectIndex((activeIndex - 1 + items.length) % items.length)}
                aria-label="Previous project"
                className="flex absolute left-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 items-center justify-center text-[#FFFFFF]/80 hover:text-[#F4E11B] transition-colors"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() => onSelectIndex((activeIndex + 1) % items.length)}
                aria-label="Next project"
                className="flex absolute right-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 items-center justify-center text-[#FFFFFF]/80 hover:text-[#F4E11B] transition-colors"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div className="w-full max-w-4xl space-y-6">
            {item.is_before_after && item.before_image_url && item.after_image_url ? (
              <BeforeAfterSlider
                beforeUrl={item.before_image_url}
                afterUrl={item.after_image_url}
                title={item.title}
              />
            ) : (
              <div className="overflow-hidden bg-[#080B12] max-h-[70vh] flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image_url}
                  alt={item.caption || item.title}
                  className="max-h-[70vh] w-auto object-contain"
                />
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#FFFFFF]/15 pt-5">
              <div className="space-y-1">
                <p className="text-[10px] tracking-[0.22em] uppercase text-[#F4E11B]">
                  {item.category}
                  {item.vehicle_model ? ` · ${item.vehicle_model}` : ""}
                  {items.length > 1 ? ` · ${activeIndex + 1} / ${items.length}` : ""}
                </p>
                <h3 className="font-display font-bold text-2xl uppercase text-[#FFFFFF]">
                  {item.title}
                </h3>
                {(item.caption || item.description) && (
                  <p className="text-sm text-[#FFFFFF]/65">
                    {item.caption || item.description}
                  </p>
                )}
              </div>

              <a
                href={buildWhatsAppUrl(
                  `Hello 4 LINE CAR DECORS, I saw "${item.title}" in your gallery and would like a quote for a similar upgrade.`,
                  whatsappNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-2 bg-[#0035AD] px-5 py-3 text-[11px] font-medium tracking-[0.18em] uppercase text-[#FFFFFF] hover:bg-[#F4E11B] hover:text-[#080B12] transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Enquire Similar</span>
              </a>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
