import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Check, MessageCircle, Phone } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { EnquiryForm } from "@/components/EnquiryForm";
import {
  getPublishedServices,
  getServiceBySlug,
  getSiteSettings,
} from "@/lib/data";
import { buildServiceEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export async function generateStaticParams() {
  const services = await getPublishedServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Service Not Found" };
  return {
    title: `${service.name} in Coimbatore`,
    description: service.short_description,
    openGraph: {
      title: `${service.name} | 4 LINE CAR DECORS Coimbatore`,
      description: service.short_description,
      images: [service.image_url],
    },
  };
}

async function ServiceDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, service, allServices] = await Promise.all([
    getSiteSettings(),
    getServiceBySlug(slug),
    getPublishedServices(),
  ]);

  if (!service) {
    notFound();
  }

  const related = allServices.filter((s) => s.slug !== service.slug).slice(0, 3);
  const waHref = buildWhatsAppUrl(
    buildServiceEnquiryMessage(service.name),
    settings.whatsapp_number
  );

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
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 space-y-20">
          <div>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] uppercase text-[#080B12]/60 hover:text-[#0035AD] mb-10 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Services</span>
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-6 relative aspect-[4/3] bg-[#F5F5F3] overflow-hidden">
                <Image
                  src={service.image_url}
                  alt={service.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>

              <div className="lg:col-span-6 space-y-6">
                <span className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#0035AD]">
                  4 LINE CAR DECORS · Coimbatore
                </span>
                <h1 className="font-display font-bold text-4xl sm:text-6xl leading-[0.95] uppercase text-[#080B12]">
                  {service.name}
                </h1>
                <p className="text-base leading-relaxed text-[#080B12]/70">
                  {service.full_description}
                </p>

                {service.highlights.length > 0 && (
                  <div className="border-t border-[#080B12]/12 pt-6 space-y-3">
                    <h2 className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#080B12]/50">
                      Showroom Standards
                    </h2>
                    <ul className="space-y-2.5">
                      {service.highlights.map((hl) => (
                        <li key={hl} className="flex items-start gap-2.5 text-sm text-[#080B12]/80">
                          <Check className="h-4 w-4 text-[#0035AD] shrink-0 mt-0.5" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex flex-wrap gap-3 pt-4">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-[#0035AD] text-[#FFFFFF] px-6 py-3.5 text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-[#080B12] transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Enquire on WhatsApp</span>
                  </a>
                  <a
                    href={`tel:${settings.primary_phone.replace(/\s+/g, "")}`}
                    className="inline-flex items-center justify-center gap-2 border border-[#080B12]/20 px-6 py-3.5 text-[11px] font-medium tracking-[0.18em] uppercase text-[#080B12] hover:border-[#080B12] transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>Call {settings.primary_phone}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 border-t border-[#080B12]/12 pt-16">
            <div className="lg:col-span-6">
              <EnquiryForm
                services={allServices}
                sourcePage={`service:${service.slug}`}
                defaultInterest={service.name}
              />
            </div>

            <div className="lg:col-span-6 space-y-6">
              <h2 className="font-display font-bold text-3xl uppercase text-[#080B12]">
                Other Disciplines
              </h2>
              <div className="divide-y divide-[#080B12]/12 border-t border-[#080B12]/12">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/services/${item.slug}`}
                    className="group py-5 flex items-center gap-5"
                  >
                    <div className="relative h-20 w-28 shrink-0 overflow-hidden bg-[#F5F5F3]">
                      <Image
                        src={item.image_url}
                        alt={item.name}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-display font-bold text-xl uppercase text-[#080B12] group-hover:text-[#0035AD] transition-colors">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#080B12]/60 line-clamp-2 mt-1">
                        {item.short_description}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#0035AD] shrink-0 transition-transform group-hover:translate-x-1" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer settings={settings} services={allServices} />
      <MobileStickyBar
        primaryPhone={settings.primary_phone}
        whatsappNumber={settings.whatsapp_number}
      />
    </>
  );
}

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FFFFFF] flex items-center justify-center text-[11px] font-medium uppercase tracking-[0.24em] text-[#080B12]/45">
          Loading Service Details...
        </div>
      }
    >
      <ServiceDetailContent params={params} />
    </Suspense>
  );
}
