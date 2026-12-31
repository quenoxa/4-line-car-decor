"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  MapPin,
  Sparkles,
  Wrench,
} from "lucide-react";
import type { SiteSettings } from "@/lib/types";

interface HeroSectionProps {
  settings: SiteSettings;
}

const FLOATING_CARDS = [
  {
    id: "seat-covers",
    label: "Seat Covers",
    tag: "01",
    image: "/images/products/seat-covers.webp",
    href: "/services/seat-covers",
    desktopClass:
      "lg:-top-[6%] lg:left-[2%] xl:left-[4%] lg:w-[152px] xl:w-[168px] -rotate-3",
    floatY: [0, -8, 0],
    duration: 5.2,
  },
  {
    id: "led-lighting",
    label: "LED Lighting",
    tag: "02",
    image: "/images/products/fog-lamps.webp",
    href: "/services/lighting-fog-lamps",
    desktopClass:
      "lg:-top-[8%] lg:right-[0%] xl:right-[2%] lg:w-[148px] xl:w-[164px] rotate-2",
    floatY: [0, 7, 0],
    duration: 5.8,
  },
  {
    id: "car-audio",
    label: "Car Audio Systems",
    tag: "03",
    image: "/images/products/audio-systems.webp",
    href: "/services/car-audio",
    desktopClass:
      "lg:-bottom-[4%] lg:right-[2%] xl:right-[4%] lg:w-[162px] xl:w-[178px] -rotate-2",
    floatY: [0, -6, 0],
    duration: 6.2,
  },
] as const;

const TRUST_ITEMS = [
  { icon: Award, label: "Quality Accessories" },
  { icon: Wrench, label: "Professional Installation" },
  { icon: Sparkles, label: "Custom Styling" },
  { icon: MapPin, label: "Trusted in Coimbatore" },
] as const;

export function HeroSection({ settings }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const carY = useTransform(scrollYProgress, [0, 1], [0, 28]);
  const carScale = useTransform(scrollYProgress, [0, 1], [1, 1.03]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-[100svh] bg-[#0035AD] text-[#FFFFFF] flex flex-col justify-between overflow-hidden pt-[76px]"
    >
      {/* Subtle Architectural Blue Background Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      {/* Soft Studio Spotlight behind Vehicle */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute top-1/2 right-[6%] -translate-y-1/2 w-[560px] h-[560px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,0.16) 0%, rgba(0,53,173,0) 70%)",
        }}
      />

      {/* Diagonal White Geometric Accent along Bottom-Right Edge (above trust bar) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute bottom-[52px] right-0 w-[30%] h-[16%] bg-[#FFFFFF]/95"
        style={{ clipPath: "polygon(100% 0, 100% 100%, 30% 100%)" }}
      />

      {/* Minimal Yellow Diagonal Stripes Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:flex items-center gap-2 absolute top-24 right-8 z-20 opacity-90"
      >
        <span className="h-7 w-1.5 bg-[#F4E11B] rotate-[24deg]" />
        <span className="h-7 w-1.5 bg-[#F4E11B] rotate-[24deg]" />
        <span className="h-7 w-1.5 bg-[#FFFFFF]/55 rotate-[24deg]" />
      </div>

      {/* Main Campaign Grid */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 px-5 sm:px-8 lg:px-12 py-10 sm:py-12 lg:py-8 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-4 items-center w-full">
          {/* LEFT SIDE: Oversized Editorial Typography */}
          <div className="lg:col-span-5 space-y-6 relative z-20 min-w-0">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-3"
            >
              <span className="h-[2px] w-7 bg-[#F4E11B]" />
              <span className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#FFFFFF]/90">
                Premium Automotive Accessories
              </span>
            </motion.div>

            {/* Oversized Italic Condensed Headline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-fit"
            >
              <h1 className="font-display font-extrabold italic uppercase text-[#FFFFFF] text-[68px] sm:text-[96px] lg:text-[104px] xl:text-[120px] leading-[0.86] tracking-[-0.01em]">
                <span className="flex items-baseline gap-1.5">
                  <span className="text-[#F4E11B] not-italic font-extrabold">#</span>
                  <span>DRIVE</span>
                </span>
                <span className="block pl-1">YOUR</span>
                <span className="relative inline-block pl-1">
                  <span>STYLE</span>
                  <span className="text-[#F4E11B]">.</span>
                  <span
                    aria-hidden="true"
                    className="block h-[6px] sm:h-[8px] w-full bg-[#F4E11B] mt-1 -skew-x-12"
                  />
                </span>
              </h1>

              {/* Small Yellow Circular Graphic Accents */}
              <motion.span
                aria-hidden="true"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.45, delay: 0.4 }}
                className="hidden sm:block absolute top-4 -right-8 h-4 w-4 rounded-full bg-[#F4E11B]"
              />
              <span
                aria-hidden="true"
                className="hidden sm:block absolute bottom-12 -right-12 h-7 w-7 rounded-full border-2 border-[#F4E11B]/75"
              />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.25 }}
              className="text-sm sm:text-base font-normal leading-relaxed text-[#FFFFFF]/90 max-w-md"
            >
              Custom Accessories. Professional Installation.
              <br />
              A Unique Look for Your Car.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.35 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2"
            >
              <Link
                href="#services"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#F4E11B] text-[#0035AD] px-7 py-3.5 text-xs font-bold tracking-[0.14em] uppercase transition-all duration-200 hover:bg-[#FFFFFF] hover:text-[#0035AD]"
              >
                <span>Explore Our Services</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              <Link
                href="#contact"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#FFFFFF]/75 bg-transparent text-[#FFFFFF] px-7 py-3.5 text-xs font-semibold tracking-[0.14em] uppercase transition-all duration-200 hover:bg-[#FFFFFF] hover:text-[#0035AD]"
              >
                <span>Get a Quote</span>
              </Link>
            </motion.div>

            <div className="pt-2 flex items-center gap-3 text-[10px] font-mono-spec tracking-[0.2em] uppercase text-[#FFFFFF]/65">
              <span>{settings.business_name}</span>
              <span>·</span>
              <span>VOC PARK / CBE</span>
            </div>
          </div>

          {/* RIGHT SIDE: User's Custom 4 LINE Black SUV Cutout + 3 Floating Cards */}
          <div className="lg:col-span-7 relative min-w-0 lg:pt-12 lg:pb-8">
            {/* Hand-drawn Yellow Directional Arrow SVG (Desktop) */}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 120 70"
              fill="none"
              className="pointer-events-none hidden lg:block absolute -top-6 left-[24%] z-30 w-24 h-14 text-[#F4E11B]"
            >
              <motion.path
                d="M8 52 C 30 14, 72 10, 108 34"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="6 4"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.95 }}
                transition={{ duration: 1.0, delay: 0.45 }}
              />
              <motion.path
                d="M97 22 L110 35 L93 38"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 1.25 }}
              />
            </motion.svg>

            {/* Clean Transparent SUV Cutout with Natural Contact Shadow */}
            <motion.div
              style={{ y: carY, scale: carScale }}
              initial={{ opacity: 0, scale: 0.96, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="relative mx-auto w-full max-w-[820px] will-change-transform"
            >
              {/* Soft ground shadow directly beneath the tires */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 sm:bottom-0 left-1/2 -translate-x-1/2 w-[84%] h-8 sm:h-11 rounded-full bg-[#080B12]/55 blur-xl"
              />

              <div className="relative aspect-[2/1] w-full">
                <Image
                  src="/images/hero-4line-suv.png"
                  alt="4 LINE CAR DECORS custom black SUV with signature yellow accents"
                  fill
                  preload
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-contain object-center drop-shadow-[0_24px_38px_rgba(8,11,18,0.45)]"
                />
              </div>
            </motion.div>

            {/* Desktop Floating Product Cards (Orbiting the SUV seamlessly) */}
            <div className="hidden lg:block">
              {FLOATING_CARDS.map((card, idx) => (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: [...card.floatY] }}
                  transition={{
                    opacity: { duration: 0.55, delay: 0.4 + idx * 0.12 },
                    y: {
                      duration: card.duration,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: idx * 0.4,
                    },
                  }}
                  className={`absolute z-30 ${card.desktopClass}`}
                >
                  <Link
                    href={card.href}
                    className="group block rounded-xl bg-[#002680]/85 backdrop-blur-md border border-[#FFFFFF]/25 p-2 shadow-[0_18px_40px_rgba(8,11,18,0.4)] transition-all duration-300 hover:border-[#F4E11B] hover:scale-[1.04]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#080B12] mb-2">
                      <Image
                        src={card.image}
                        alt={card.label}
                        fill
                        sizes="180px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-1.5 left-1.5 bg-[#080B12]/75 px-1.5 py-0.5 font-mono-spec text-[9px] text-[#F4E11B] rounded">
                        {card.tag}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 px-1 pb-0.5">
                      <span className="font-display font-bold text-sm tracking-[0.04em] uppercase text-[#FFFFFF] leading-tight">
                        {card.label}
                      </span>
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F4E11B] text-[#0035AD] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Mobile & Tablet Clean 3-Card Grid Below Vehicle */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 mt-6 lg:hidden">
              {FLOATING_CARDS.map((card) => (
                <Link
                  key={`m-${card.id}`}
                  href={card.href}
                  className="group block rounded-xl bg-[#002680]/85 border border-[#FFFFFF]/25 p-1.5 sm:p-2 transition-colors hover:border-[#F4E11B]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#080B12] mb-1.5 sm:mb-2">
                    <Image
                      src={card.image}
                      alt={card.label}
                      fill
                      sizes="140px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1 px-0.5">
                    <span className="font-display font-bold text-[11px] sm:text-sm tracking-[0.03em] uppercase text-[#FFFFFF] leading-tight truncate">
                      {card.label}
                    </span>
                    <span className="hidden sm:flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F4E11B] text-[#0035AD]">
                      <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Hero Trust Indicators Strip */}
      <div className="relative z-20 border-t border-[#FFFFFF]/15 bg-[#080B12]">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0">
            {TRUST_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`flex items-center justify-start lg:justify-center gap-2.5 text-[10px] sm:text-[11px] font-semibold tracking-[0.16em] uppercase text-[#FFFFFF]/90 ${
                    idx < TRUST_ITEMS.length - 1
                      ? "lg:border-r lg:border-[#FFFFFF]/20"
                      : ""
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 text-[#F4E11B] shrink-0" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
