import { Suspense } from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { GallerySection } from "@/components/home/GallerySection";
import {
  getActiveGalleryCategories,
  getPublishedGalleryItems,
  getPublishedServices,
  getSeoForRoute,
  getSiteSettings,
} from "@/lib/data";
import { getInstagramIntegration } from "@/lib/integrations";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoForRoute("gallery");
  if (!seo) return { title: "Gallery" };
  return {
    title: seo.meta_title,
    description: seo.meta_description,
    keywords: seo.keywords.split(",").map((k) => k.trim()),
  };
}

async function GalleryPageContent() {
  const [settings, galleryItems, galleryCategories, services] = await Promise.all([
    getSiteSettings(),
    getPublishedGalleryItems(),
    getActiveGalleryCategories(),
    getPublishedServices(),
  ]);
  const instagram = await getInstagramIntegration(settings);

  return (
    <>
      <Navbar
        whatsappNumber={settings.whatsapp_number}
        primaryPhone={settings.primary_phone}
        address={settings.address}
        instagramUrl={settings.instagram_url}
        instagramHandle={settings.instagram_handle}
      />
      <main className="flex-1 bg-[#FFFFFF] pt-20">
        <GallerySection
          items={galleryItems}
          galleryCategories={galleryCategories}
          instagram={instagram}
          whatsappNumber={settings.whatsapp_number}
          compactMode={false}
        />
      </main>
      <Footer settings={settings} services={services} />
      <MobileStickyBar
        primaryPhone={settings.primary_phone}
        whatsappNumber={settings.whatsapp_number}
      />
    </>
  );
}

export default function GalleryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FFFFFF] flex items-center justify-center text-[11px] font-medium uppercase tracking-[0.24em] text-[#080B12]/45">
          Loading Gallery...
        </div>
      }
    >
      <GalleryPageContent />
    </Suspense>
  );
}
