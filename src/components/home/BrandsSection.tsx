"use client";

import { motion } from "framer-motion";
import { Reveal } from "@/components/Reveal";
import type { BrandItem } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface BrandsSectionProps {
  brands: BrandItem[];
  whatsappNumber: string;
}

export function BrandsSection({ brands, whatsappNumber }: BrandsSectionProps) {
  if (brands.length === 0) return null;

  return (
    <section className="bg-[#080B12] text-[#FFFFFF] py-16 sm:py-20">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b border-[#FFFFFF]/12">
            <div className="space-y-2">
              <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#F4E11B]">
                Equipment Lines
              </span>
              <h2 className="font-display font-bold text-3xl sm:text-4xl uppercase text-[#FFFFFF]">
                Curated Automotive Brands
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-[#FFFFFF]/55 max-w-sm">
              Contact our Coimbatore showroom to confirm current in-stock models and
              vehicle compatibility.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-[#FFFFFF]/12">
          {brands.map((brand, idx) => (
            <motion.a
              key={brand.id}
              href={buildWhatsAppUrl(
                `Hello 4 LINE CAR DECORS, please confirm current availability and compatible models for ${brand.name} products.`,
                whatsappNumber
              )}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className={`group py-10 px-6 flex flex-col justify-between gap-4 transition-colors duration-200 hover:bg-[#FFFFFF]/5 border-[#FFFFFF]/12 ${
                idx < brands.length - 1 ? "lg:border-r" : ""
              } ${idx % 2 === 0 ? "border-r" : ""} ${idx < 2 ? "border-b lg:border-b-0" : ""}`}
            >
              <span className="font-display font-bold text-3xl sm:text-4xl tracking-[0.08em] uppercase text-[#FFFFFF]/80 group-hover:text-[#F4E11B] transition-colors">
                {brand.name}
              </span>
              <span className="text-[10px] tracking-[0.2em] uppercase text-[#FFFFFF]/45 group-hover:text-[#FFFFFF]/75 transition-colors">
                {brand.verification_status === "confirmed" ? "Confirmed Line" : "Enquire Stock"}
              </span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
