import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Layers, MessageCircle, Phone } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { ProductImageGallery } from "@/components/ProductImageGallery";
import {
  getProductBySlug,
  getPublishedServices,
  getRelatedProducts,
  getSiteSettings,
} from "@/lib/data";
import { buildProductEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: `${product.brand ? product.brand + " " : ""}${product.name}`,
    description: product.short_description,
    openGraph: {
      title: `${product.name} | 4 LINE CAR DECORS Coimbatore`,
      description: product.short_description,
      images: product.image_url ? [product.image_url] : ["/images/hero-porsche-911.jpg"],
    },
  };
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, product, services] = await Promise.all([
    getSiteSettings(),
    getProductBySlug(slug),
    getPublishedServices(),
  ]);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product.category_id, product.id);
  const waHref = buildWhatsAppUrl(
    buildProductEnquiryMessage(product.name, product.brand),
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
              href="/products"
              className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] uppercase text-[#080B12]/60 hover:text-[#0035AD] mb-10 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Catalogue</span>
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-6">
                <ProductImageGallery
                  productName={product.name}
                  images={product.images}
                />
              </div>

              <div className="lg:col-span-6 space-y-6">
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium tracking-[0.2em] uppercase">
                  <span className="text-[#0035AD]">{product.category_name}</span>
                  {product.brand && (
                    <>
                      <span className="text-[#080B12]/25">/</span>
                      <span className="text-[#080B12]/70">{product.brand}</span>
                    </>
                  )}
                  {product.availability_status && (
                    <span className="text-[#080B12]/50">
                      · {product.availability_status}
                    </span>
                  )}
                </div>

                <h1 className="font-display font-bold text-4xl sm:text-6xl leading-[0.95] uppercase text-[#080B12]">
                  {product.name}
                </h1>

                <p className="text-base leading-relaxed text-[#080B12]/70">
                  {product.full_description || product.short_description}
                </p>

                {product.specs.length > 0 && (
                  <div className="border-t border-[#080B12]/12 divide-y divide-[#080B12]/12">
                    {product.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="flex items-center justify-between gap-4 py-3.5 text-sm"
                      >
                        <span className="text-[11px] uppercase tracking-[0.16em] text-[#080B12]/50">
                          {spec.label}
                        </span>
                        <span className="text-[#080B12] font-medium text-right">
                          {spec.value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-xs text-[#080B12]/55 pt-2">
                  Exact pricing and vehicle-specific fitment accessories are confirmed directly
                  by our Coimbatore showroom desk.
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-[#0035AD] text-[#FFFFFF] px-6 py-3.5 text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-[#080B12] transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Enquire for Price</span>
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

          {related.length > 0 && (
            <section className="border-t border-[#080B12]/12 pt-16 space-y-8">
              <h2 className="font-display font-bold text-3xl uppercase text-[#080B12]">
                Related in {product.category_name}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    href={`/products/${item.slug}`}
                    className="group flex flex-col"
                  >
                    <div className="relative aspect-[4/5] bg-[#F5F5F3] overflow-hidden mb-4">
                      {item.image_url ? (
                        <Image
                          src={item.image_url}
                          alt={item.name}
                          fill
                          unoptimized={item.image_url.startsWith("/api/media/")}
                          sizes="(max-width: 768px) 100vw, 25vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-[#080B12]/25">
                          <Layers className="h-8 w-8" />
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] tracking-[0.2em] uppercase text-[#0035AD]">
                      {item.brand || item.category_name}
                    </span>
                    <h3 className="font-display font-bold text-xl uppercase text-[#080B12] group-hover:text-[#0035AD] mt-1 transition-colors">
                      {item.name}
                    </h3>
                    <span className="mt-2 inline-flex items-center gap-1.5 text-[10px] tracking-[0.18em] uppercase text-[#080B12]/55">
                      <span>View</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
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

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FFFFFF] flex items-center justify-center text-[11px] font-medium uppercase tracking-[0.24em] text-[#080B12]/45">
          Loading Product...
        </div>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
