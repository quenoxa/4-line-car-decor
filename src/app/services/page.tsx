import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { getPublishedServices, getSeoForRoute, getSiteSettings } from "@/lib/data";
import { buildServiceEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoForRoute("services");
  if (!seo) return { title: "Services" };
  return {
    title: seo.meta_title,
    description: seo.meta_description,
    keywords: seo.keywords.split(",").map((k) => k.trim()),
  };
}

export default async function ServicesPage() {
  const [settings, services] = await Promise.all([
    getSiteSettings(),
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
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="max-w-3xl space-y-4 pb-14 border-b border-[#080B12]/12">
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#0035AD]" />
              <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#0035AD]">
                Services · Coimbatore
              </span>
            </div>
            <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl leading-[0.95] uppercase text-[#080B12]">
              Automotive Customization Services
            </h1>
            <p className="text-base text-[#080B12]/65 leading-relaxed">
              Precision installation and curated accessories for hatchbacks, sedans,
              SUVs, and performance vehicles at our VOC Park studio.
            </p>
          </div>

          <div className="divide-y divide-[#080B12]/12">
            {services.map((svc, idx) => (
              <article
                key={svc.slug}
                className="py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
              >
                <div className="lg:col-span-5 relative aspect-[16/10] bg-[#F5F5F3] overflow-hidden">
                  <Image
                    src={svc.image_url}
                    alt={svc.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                </div>

                <div className="lg:col-span-7 space-y-5">
                  <span className="font-mono-spec text-[11px] tracking-[0.2em] text-[#0035AD]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h2 className="font-display font-bold text-3xl sm:text-4xl uppercase text-[#080B12]">
                    {svc.name}
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-[#080B12]/70 max-w-2xl">
                    {svc.full_description}
                  </p>
                  {svc.highlights.length > 0 && (
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                      {svc.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-xs text-[#080B12]/70">
                          <Check className="h-3.5 w-3.5 text-[#0035AD] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex flex-wrap items-center gap-5 pt-4">
                    <Link
                      href={`/services/${svc.slug}`}
                      className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] uppercase text-[#080B12] hover:text-[#0035AD] transition-colors"
                    >
                      <span>View Details</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href={buildWhatsAppUrl(
                        buildServiceEnquiryMessage(svc.name),
                        settings.whatsapp_number
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#0035AD] text-[#FFFFFF] px-5 py-2.5 text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-[#080B12] transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp Enquiry</span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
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
