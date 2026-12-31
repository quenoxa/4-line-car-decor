import { Suspense } from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { ProductsCatalogueClient } from "@/components/ProductsCatalogueClient";
import {
  getActiveCategories,
  getPublishedProducts,
  getPublishedServices,
  getSeoForRoute,
  getSiteSettings,
} from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoForRoute("products");
  if (!seo) return { title: "Products" };
  return {
    title: seo.meta_title,
    description: seo.meta_description,
    keywords: seo.keywords.split(",").map((k) => k.trim()),
  };
}

async function ProductsPageContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const [settings, categories, products, services] = await Promise.all([
    getSiteSettings(),
    getActiveCategories(),
    getPublishedProducts(),
    getPublishedServices(),
  ]);

  return (
    <>
      <Navbar
        whatsappNumber={settings.whatsapp_number}
        primaryPhone={settings.primary_phone}
        address={settings.address}
        instagramUrl={settings.instagram_url}
        instagramHandle={settings.instagram_handle}
      />

      <main className="flex-1 bg-[#FFFFFF] text-[#080B12] pt-32 pb-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 space-y-12">
          <div className="max-w-3xl space-y-4">
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#0035AD]" />
              <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#0035AD]">
                Catalogue
              </span>
            </div>
            <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl leading-[0.95] uppercase text-[#080B12]">
              Automotive Products
            </h1>
            <p className="text-base text-[#080B12]/65 leading-relaxed">
              Browse verified product categories and showroom additions. Enquire directly on
              WhatsApp for vehicle-specific compatibility, model availability, and pricing.
            </p>
          </div>

          <ProductsCatalogueClient
            categories={categories}
            products={products}
            whatsappNumber={settings.whatsapp_number}
            initialCategory={sp.category || "all"}
            initialQuery={sp.q || ""}
          />
        </div>
      </main>

      <Footer settings={settings} services={services} />
      <MobileStickyBar
        primaryPhone={settings.primary_phone}
        whatsappNumber={settings.whatsapp_number}
      />
    </>
  );
}

export default function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FFFFFF] flex items-center justify-center text-[11px] font-medium uppercase tracking-[0.24em] text-[#080B12]/45">
          Loading Catalogue...
        </div>
      }
    >
      <ProductsPageContent searchParams={searchParams} />
    </Suspense>
  );
}
