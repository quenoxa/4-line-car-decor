"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Camera, Maximize2, MessageCircle } from "lucide-react";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { GalleryLightbox } from "@/components/GalleryLightbox";
import { InstagramIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type {
  GalleryCategoryItem,
  GalleryItem,
  InstagramIntegrationPayload,
} from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface GallerySectionProps {
  items: GalleryItem[];
  galleryCategories: GalleryCategoryItem[];
  instagram: InstagramIntegrationPayload;
  whatsappNumber: string;
  compactMode?: boolean;
}

const BEFORE_AFTER_SLOTS = [
  {
    key: "interior",
    title: "Car Interior",
    beforeLabel: "Original Factory Cabin",
    afterLabel: "Modified Showroom Finish",
    categoryHint: "Interior Customization",
    note: "Awaiting verified before-and-after interior photographs from 4 LINE CAR DECORS.",
  },
  {
    key: "lighting",
    title: "LED Lighting",
    beforeLabel: "Factory Halogen Output",
    afterLabel: "Upgraded LED Illumination",
    categoryHint: "Lighting Upgrades",
    note: "Awaiting verified before-and-after lighting photographs from 4 LINE CAR DECORS.",
  },
  {
    key: "seat-covers",
    title: "Seat Covers",
    beforeLabel: "Original Upholstery",
    afterLabel: "Custom Tailored Fitment",
    categoryHint: "Seat Cover Installation",
    note: "Awaiting verified before-and-after upholstery photographs from 4 LINE CAR DECORS.",
  },
] as const;

export function GallerySection({
  items,
  galleryCategories,
  instagram,
  whatsappNumber,
  compactMode = true,
}: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [baFilter, setBaFilter] = useState<"all" | "interior" | "lighting" | "seat-covers">("all");

  const categoryTabs = useMemo(() => {
    const names = galleryCategories.map((c) => c.name);
    for (const item of items) {
      if (item.category && !names.includes(item.category)) {
        names.push(item.category);
      }
    }
    return ["All", ...names];
  }, [galleryCategories, items]);

  const standardAndFeaturedItems = useMemo(() => {
    const base =
      activeCategory === "All"
        ? items
        : items.filter((item) => item.category === activeCategory);
    return compactMode ? base.slice(0, 6) : base;
  }, [items, activeCategory, compactMode]);

  const beforeAfterItems = useMemo(() => {
    const pairs = items.filter(
      (i) => i.is_before_after && i.before_image_url && i.after_image_url
    );
    if (baFilter === "all") return pairs;
    if (baFilter === "interior") {
      return pairs.filter((p) => p.category.toLowerCase().includes("interior"));
    }
    if (baFilter === "lighting") {
      return pairs.filter((p) => p.category.toLowerCase().includes("lighting"));
    }
    return pairs.filter((p) => p.category.toLowerCase().includes("seat"));
  }, [items, baFilter]);

  const exhibitionPlaceholders = useMemo(() => {
    const sourceCats =
      activeCategory === "All"
        ? galleryCategories.slice(0, 4)
        : galleryCategories.filter((c) => c.name === activeCategory);
    return sourceCats.length > 0 ? sourceCats : galleryCategories.slice(0, 3);
  }, [galleryCategories, activeCategory]);

  return (
    <section
      id="gallery"
      className="bg-[#FFFFFF] text-[#080B12] py-20 sm:py-28 border-b border-[#080B12]/10"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 space-y-24">
        {/* Editorial Gallery */}
        <div>
          <Reveal immediate={!compactMode}>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="space-y-3 max-w-2xl">
                <div className="flex items-center gap-3">
                  <span className="h-[1px] w-8 bg-[#0035AD]" />
                  <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#0035AD]">
                    Gallery
                  </span>
                </div>
                <h2 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl leading-[0.95] uppercase text-[#080B12]">
                  Selected Builds
                </h2>
                <p className="text-sm sm:text-base text-[#080B12]/65 leading-relaxed">
                  Verified vehicle upgrades photographed at our Coimbatore studio. Never stock
                  imagery presented as customer builds.
                </p>
              </div>

              {compactMode && (
                <Link
                  href="/gallery"
                  className="group inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] uppercase text-[#080B12]/70 hover:text-[#0035AD] transition-colors"
                >
                  <span>Full Gallery</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              )}
            </div>
          </Reveal>

          {/* Underline Filter Tabs */}
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar pb-4 mb-10 border-b border-[#080B12]/12 max-w-full min-w-0">
            {categoryTabs.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 pb-1 text-[11px] font-medium tracking-[0.18em] uppercase border-b-2 transition-colors ${
                  activeCategory === cat
                    ? "border-[#0035AD] text-[#0035AD]"
                    : "border-transparent text-[#080B12]/55 hover:text-[#080B12]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {standardAndFeaturedItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
              {standardAndFeaturedItems.map((item, idx) => {
                const layoutCls =
                  item.is_featured || idx === 0
                    ? "lg:col-span-7"
                    : idx === 1
                    ? "lg:col-span-5"
                    : "lg:col-span-4";
                const aspectCls =
                  item.is_featured || idx === 0
                    ? "aspect-[16/10]"
                    : idx === 1
                    ? "aspect-[4/5]"
                    : "aspect-[4/3]";

                return (
                  <article key={item.id} className={`group flex flex-col ${layoutCls}`}>
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      className={`relative block w-full overflow-hidden bg-[#F5F5F3] text-left cursor-pointer mb-4 ${aspectCls}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.is_before_after ? item.after_image_url : item.image_url}
                        alt={item.caption || item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <span className="absolute top-4 right-4 bg-[#FFFFFF] p-2 text-[#080B12] opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="h-3.5 w-3.5" />
                      </span>
                    </button>

                    <div className="flex items-baseline justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-[10px] tracking-[0.2em] uppercase text-[#0035AD]">
                          {item.category}
                          {item.vehicle_model ? ` · ${item.vehicle_model}` : ""}
                        </p>
                        <h3 className="font-display font-bold text-2xl uppercase text-[#080B12]">
                          {item.title}
                        </h3>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            /* Clean Editorial Placeholders when no verified uploads exist yet */
            <div className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#080B12]/12">
                {exhibitionPlaceholders.map((cat, idx) => (
                  <div
                    key={cat.slug}
                    className="border-r border-b border-[#080B12]/12 p-7 min-h-[280px] flex flex-col justify-between bg-[#FFFFFF]"
                  >
                    <div className="flex items-center justify-between text-[10px] tracking-[0.2em] uppercase">
                      <span className="font-mono-spec text-[#0035AD]">
                        0{idx + 1}
                      </span>
                      <span className="text-[#080B12]/40">Exhibition Slot</span>
                    </div>

                    <div className="space-y-2.5 py-6">
                      <Camera className="h-5 w-5 text-[#080B12]/35" />
                      <h3 className="font-display font-bold text-2xl uppercase text-[#080B12]">
                        {cat.name}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#080B12]/60">
                        Awaiting verified customer build photographs from our Coimbatore workshop.
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-[#080B12]/10 text-[11px] font-medium tracking-[0.14em] uppercase">
                      <a
                        href={buildWhatsAppUrl(
                          `Hello 4 LINE CAR DECORS, could you share recent ${cat.name} photos from your workshop?`,
                          whatsappNumber
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#0035AD] hover:text-[#080B12] transition-colors"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Request Photos</span>
                      </a>
                      <Link
                        href="/admin"
                        className="text-[#080B12]/45 hover:text-[#080B12]"
                      >
                        Upload
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quiet Instagram Row */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 py-8 border-t border-b border-[#080B12]/12">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] uppercase text-[#0035AD]">
                    <InstagramIcon className="h-3.5 w-3.5" />
                    <span>{instagram.handle}</span>
                  </div>
                  <p className="text-sm text-[#080B12]/65">{instagram.statusNote}</p>
                </div>

                {instagram.connected && instagram.media.length > 0 ? (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 shrink-0">
                    {instagram.media.slice(0, 6).map((post) => (
                      <a
                        key={post.id}
                        href={post.permalink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-14 w-14 overflow-hidden bg-[#F5F5F3] block"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={post.thumbnailUrl || post.mediaUrl}
                          alt={post.caption || "4 LINE CAR DECORS Instagram"}
                          className="h-full w-full object-cover"
                        />
                      </a>
                    ))}
                  </div>
                ) : (
                  <a
                    href={instagram.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-2 border border-[#080B12]/20 px-5 py-3 text-[11px] font-medium tracking-[0.18em] uppercase text-[#080B12] hover:bg-[#080B12] hover:text-[#FFFFFF] transition-colors"
                  >
                    <InstagramIcon className="h-3.5 w-3.5" />
                    <span>Follow {instagram.handle}</span>
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Before & After Comparison Section */}
        <div id="before-after" className="space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-xl">
              <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#0035AD]">
                Comparison
              </span>
              <h3 className="font-display font-bold text-3xl sm:text-5xl uppercase text-[#080B12]">
                Before &amp; After
              </h3>
            </div>

            <div className="flex items-center gap-6 overflow-x-auto no-scrollbar max-w-full min-w-0 border-b border-[#080B12]/12 pb-2">
              {[
                { id: "all", label: "All" },
                { id: "interior", label: "Interior" },
                { id: "lighting", label: "Lighting" },
                { id: "seat-covers", label: "Seat Covers" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBaFilter(tab.id as typeof baFilter)}
                  className={`shrink-0 pb-1 text-[11px] font-medium tracking-[0.18em] uppercase border-b-2 transition-colors ${
                    baFilter === tab.id
                      ? "border-[#0035AD] text-[#0035AD]"
                      : "border-transparent text-[#080B12]/50 hover:text-[#080B12]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {beforeAfterItems.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              {beforeAfterItems.map((pair) => (
                <article key={pair.id} className="space-y-4">
                  <BeforeAfterSlider
                    beforeUrl={pair.before_image_url}
                    afterUrl={pair.after_image_url}
                    title={pair.title}
                  />
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#0035AD]">
                      {pair.category}
                      {pair.vehicle_model ? ` · ${pair.vehicle_model}` : ""}
                    </p>
                    <h4 className="font-display font-bold text-2xl uppercase text-[#080B12] mt-1">
                      {pair.title}
                    </h4>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {BEFORE_AFTER_SLOTS.filter(
                (slot) => baFilter === "all" || slot.key === baFilter
              ).map((slot) => (
                <div
                  key={slot.key}
                  className="border-t border-[#080B12]/15 pt-6 space-y-4"
                >
                  <div className="aspect-[16/10] w-full flex overflow-hidden">
                    <div className="w-1/2 bg-[#080B12] text-[#FFFFFF] p-4 flex flex-col justify-between">
                      <span className="text-[9px] tracking-[0.2em] uppercase text-[#FFFFFF]/55">
                        Before
                      </span>
                      <p className="text-xs font-light leading-snug text-[#FFFFFF]/80">
                        {slot.beforeLabel}
                      </p>
                    </div>
                    <div className="w-1/2 bg-[#0035AD] text-[#FFFFFF] p-4 flex flex-col justify-between items-end text-right">
                      <span className="text-[9px] tracking-[0.2em] uppercase text-[#F4E11B]">
                        After
                      </span>
                      <p className="text-xs font-light leading-snug">
                        {slot.afterLabel}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="font-display font-bold text-2xl uppercase text-[#080B12]">
                      {slot.title}
                    </h4>
                    <p className="text-xs leading-relaxed text-[#080B12]/60">
                      {slot.note}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <GalleryLightbox
        items={standardAndFeaturedItems}
        activeIndex={lightboxIndex}
        whatsappNumber={whatsappNumber}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />
    </section>
  );
}
