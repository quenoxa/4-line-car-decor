import { Suspense } from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { ContactLocationSection } from "@/components/home/ContactLocationSection";
import {
  getPublishedServices,
  getSeoForRoute,
  getSiteSettings,
} from "@/lib/data";
import { getReviewsIntegration } from "@/lib/integrations";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoForRoute("contact");
  if (!seo) return { title: "Contact" };
  return {
    title: seo.meta_title,
    description: seo.meta_description,
    keywords: seo.keywords.split(",").map((k) => k.trim()),
  };
}

async function ContactPageContent() {
  const [settings, services] = await Promise.all([
    getSiteSettings(),
    getPublishedServices(),
  ]);
  const reviewsData = await getReviewsIntegration(settings);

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
        <ContactLocationSection
          settings={settings}
          services={services}
          liveHoursText={reviewsData.liveHoursText}
          sourcePage="contact"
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

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FFFFFF] flex items-center justify-center text-[11px] font-medium uppercase tracking-[0.24em] text-[#080B12]/45">
          Loading Contact...
        </div>
      }
    >
      <ContactPageContent />
    </Suspense>
  );
}
