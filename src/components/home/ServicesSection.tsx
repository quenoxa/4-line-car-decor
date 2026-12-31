"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import type { ServiceItem } from "@/lib/types";
import { buildServiceEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

interface ServicesSectionProps {
  services: ServiceItem[];
  whatsappNumber: string;
}

const EDITORIAL_SERVICES = [
  {
    num: "01",
    title: "Interior Accessories",
    description:
      "Ambient trim, dashboard accents, armrests, and cabin detailing fitted seamlessly.",
    matchKeys: ["interior"],
  },
  {
    num: "02",
    title: "Exterior Accessories",
    description:
      "Body moldings, spoilers, visors, and protective styling upgrades for a sharper stance.",
    matchKeys: ["exterior"],
  },
  {
    num: "03",
    title: "LED Lighting",
    description:
      "Projector headlights, fog lamps, and crisp illumination calibrated for night clarity.",
    matchKeys: ["lighting", "fog"],
  },
  {
    num: "04",
    title: "Seat Covers",
    description:
      "Custom-tailored upholstery with tight seam alignment and premium material finishes.",
    matchKeys: ["seat"],
  },
  {
    num: "05",
    title: "Floor Mats",
    description:
      "3D, 7D, and precision-cut all-weather floor protection contoured to every cabin.",
    matchKeys: ["mat"],
  },
  {
    num: "06",
    title: "Steering Accessories",
    description:
      "Hand-stitched steering wraps, grip trims, and tactile controls for confident driving.",
    matchKeys: ["steering", "interior"],
  },
  {
    num: "07",
    title: "Car Audio Systems",
    description:
      "Acoustic upgrades, component speakers, DSP tuning, and Android infotainment units.",
    matchKeys: ["audio", "android", "infotainment"],
  },
  {
    num: "08",
    title: "Car Styling Accessories",
    description:
      "Curated visual enhancements, sun control films, and bespoke modification packages.",
    matchKeys: ["modification", "styling", "sun"],
  },
] as const;

export function ServicesSection({ services, whatsappNumber }: ServicesSectionProps) {
  function resolveHref(matchKeys: readonly string[], title: string) {
    const found = services.find((svc) =>
      matchKeys.some(
        (key) =>
          svc.slug.toLowerCase().includes(key) ||
          svc.name.toLowerCase().includes(key)
      )
    );
    if (found) {
      return { href: `/services/${found.slug}`, external: false };
    }
    return {
      href: buildWhatsAppUrl(buildServiceEnquiryMessage(title), whatsappNumber),
      external: true,
    };
  }

  return (
    <section
      id="services"
      className="bg-[#FFFFFF] text-[#080B12] py-20 sm:py-24 lg:py-28 border-b border-[#080B12]/10"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14 lg:mb-16">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#0035AD]" />
                <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#0035AD]">
                  Services
                </span>
              </div>
              <h2 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl leading-[0.95] uppercase text-[#080B12]">
                Eight Core Disciplines
              </h2>
            </div>

            <Link
              href="/services"
              className="group inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] uppercase text-[#080B12]/70 hover:text-[#0035AD] transition-colors"
            >
              <span>View All Services</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      </div>

      {/* Full-width 8-column horizontal editorial grid with thin vertical dividers */}
      <div className="border-t border-b border-[#080B12]/12">
        <div className="mx-auto max-w-[1440px] grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8">
          {EDITORIAL_SERVICES.map((item, idx) => {
            const target = resolveHref(item.matchKeys, item.title);
            const inner = (
              <div className="group relative flex h-full min-h-[260px] sm:min-h-[320px] lg:min-h-[420px] flex-col justify-between p-6 lg:p-7 transition-colors duration-300 hover:bg-[#0035AD] hover:text-[#FFFFFF]">
                {/* Sequential Number at top */}
                <div className="flex items-center justify-between">
                  <span className="font-mono-spec text-[11px] font-medium tracking-[0.18em] text-[#0035AD] transition-colors duration-300 group-hover:text-[#F4E11B]">
                    {item.num}
                  </span>
                  <span className="h-1.5 w-1.5 bg-[#F4E11B] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </div>

                {/* Bold Condensed Uppercase Heading */}
                <div className="my-auto py-8">
                  <h3 className="font-display font-bold text-2xl sm:text-[26px] xl:text-[28px] leading-[1.02] tracking-[0.02em] uppercase text-[#080B12] transition-colors duration-300 group-hover:text-[#F4E11B]">
                    {item.title}
                  </h3>
                </div>

                {/* Hover-revealed short description + arrow button */}
                <div className="space-y-4">
                  <p className="text-xs leading-relaxed text-[#080B12]/65 transition-all duration-300 lg:opacity-0 lg:translate-y-2 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 group-hover:text-[#FFFFFF]/85">
                    {item.description}
                  </p>
                  <div className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#0035AD] transition-all duration-300 lg:opacity-0 lg:translate-y-1 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 group-hover:text-[#F4E11B]">
                    <span>Explore</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </div>
              </div>
            );

            const borderClasses = [
              "border-b border-r border-[#080B12]/12",
              "lg:border-b-0",
              idx % 2 === 1 ? "border-r-0 md:border-r" : "",
              idx % 4 === 3 ? "md:border-r-0 lg:border-r" : "",
              idx === 7 ? "lg:border-r-0" : "",
              idx >= 6 ? "border-b-0" : "",
              idx >= 4 ? "md:border-b-0" : "",
            ].join(" ");

            return target.external ? (
              <a
                key={item.num}
                href={target.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`block ${borderClasses} focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#0035AD]`}
              >
                {inner}
              </a>
            ) : (
              <Link
                key={item.num}
                href={target.href}
                className={`block ${borderClasses} focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#0035AD]`}
              >
                {inner}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
