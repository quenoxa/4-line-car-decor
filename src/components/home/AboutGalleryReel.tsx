"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface AboutGalleryReelProps {
  whatsappNumber: string;
}

const REEL_ITEMS = [
  {
    id: "01",
    title: "Interior Customisation",
    image: "/images/services/interior-customization.jpg",
    href: "/services/interior-customization",
  },
  {
    id: "02",
    title: "Custom Seat Covers",
    image: "/images/services/seat-covers.jpg",
    href: "/services/seat-covers",
  },
  {
    id: "03",
    title: "LED & Fog Lighting",
    image: "/images/services/lighting-fog-lamps.jpg",
    href: "/services/lighting-fog-lamps",
  },
  {
    id: "04",
    title: "Car Audio Systems",
    image: "/images/services/car-audio.jpg",
    href: "/services/car-audio",
  },
  {
    id: "05",
    title: "Android Infotainment",
    image: "/images/services/android-infotainment.jpg",
    href: "/services/android-infotainment",
  },
  {
    id: "06",
    title: "Exterior Accessories",
    image: "/images/services/exterior-accessories.jpg",
    href: "/services/exterior-accessories",
  },
  {
    id: "07",
    title: "All-Weather Floor Mats",
    image: "/images/services/car-mats.jpg",
    href: "/services/car-mats",
  },
  {
    id: "08",
    title: "Studio Detailing",
    image: "/images/about-showroom.jpg",
    href: "/gallery",
  },
];

export function AboutGalleryReel({ whatsappNumber }: AboutGalleryReelProps) {
  const viewportRef = useRef<HTMLDivElement>(null);

  const nudge = (direction: "prev" | "next") => {
    const el = viewportRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === "next" ? 300 : -300,
      behavior: "smooth",
    });
  };

  return (
    <div className="pt-14 border-t border-[#FFFFFF]/20 space-y-10">
      {/* Header Row with Eyebrow, Heading & Nav Arrows */}
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="h-[1px] w-8 bg-[#F4E11B]" />
            <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#F4E11B]">
              @fourlinecar_decors · Build Gallery
            </span>
          </div>
          <h3 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl leading-[0.94] uppercase text-[#FFFFFF]">
            Studio <span className="text-[#F4E11B]">Reel</span>
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => nudge("prev")}
            aria-label="Scroll gallery left"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#FFFFFF]/30 text-[#FFFFFF] transition-colors duration-200 hover:bg-[#F4E11B] hover:border-[#F4E11B] hover:text-[#080B12]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => nudge("next")}
            aria-label="Scroll gallery right"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#FFFFFF]/30 text-[#FFFFFF] transition-colors duration-200 hover:bg-[#F4E11B] hover:border-[#F4E11B] hover:text-[#080B12]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Full-bleed Seamless Horizontal Staggered Portrait Marquee */}
      <div
        ref={viewportRef}
        className="reels-viewport w-full overflow-x-auto no-scrollbar py-6 cursor-pointer"
      >
        <div className="reels-track px-5 sm:px-8">
          {[...REEL_ITEMS, ...REEL_ITEMS].map((item, idx) => (
            <Link
              key={`${item.id}-${idx}`}
              href={item.href}
              aria-label={`View ${item.title}`}
              className="reel-card group relative w-[228px] sm:w-[268px] aspect-[9/16] shrink-0 overflow-hidden bg-[#080B12] border border-[#FFFFFF]/15 block transition-all duration-300 hover:border-[#F4E11B]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#080B12]/90 via-[#080B12]/30 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 space-y-1.5">
                <span className="font-mono-spec text-[10px] tracking-[0.2em] text-[#F4E11B]">
                  {item.id}
                </span>
                <p className="font-display font-bold text-xl sm:text-2xl leading-[1.02] uppercase text-[#FFFFFF] group-hover:text-[#F4E11B] transition-colors">
                  {item.title}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Centered Outline CTA */}
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 flex justify-center pt-2">
        <a
          href={buildWhatsAppUrl(
            "Hello 4 LINE CAR DECORS, I saw your Build Gallery and would like to book an upgrade for my car.",
            whatsappNumber
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2.5 border border-[#FFFFFF]/35 px-7 py-3.5 text-[11px] font-medium tracking-[0.2em] uppercase text-[#FFFFFF] transition-colors duration-200 hover:bg-[#F4E11B] hover:border-[#F4E11B] hover:text-[#080B12]"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          <span>Book Your Build on WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
