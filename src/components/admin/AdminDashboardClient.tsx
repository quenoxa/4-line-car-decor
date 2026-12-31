"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Wrench,
  Images,
  MessageSquare,
  Award,
  SearchCode,
  Settings,
  LogOut,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import {
  ProductsManagerPanel,
  ServicesManagerPanel,
} from "@/components/admin/AdminPanelsPrimary";
import {
  BannersAndSeoPanel,
  BrandsAndTestimonialsPanel,
  EnquiriesManagerPanel,
  GalleryManagerPanel,
  SettingsAndHoursPanel,
} from "@/components/admin/AdminPanelsSecondary";
import type {
  BannerItem,
  BrandItem,
  CategoryItem,
  EnquiryItem,
  GalleryCategoryItem,
  GalleryItem,
  IntegrationStatusOverview,
  ProductItem,
  SeoMetadataItem,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from "@/lib/types";

type AdminTab =
  | "overview"
  | "products"
  | "services"
  | "gallery"
  | "enquiries"
  | "brands"
  | "seo"
  | "settings";

interface AdminDashboardClientProps {
  adminEmail: string;
  stats: {
    productsCount: number;
    servicesCount: number;
    galleryCount: number;
    enquiriesCount: number;
    newEnquiriesCount: number;
    brandsCount: number;
    testimonialsCount: number;
  };
  integrations: IntegrationStatusOverview;
  gbpStatus: { connected: boolean; locationTitle: string | null; statusNote: string };
  products: ProductItem[];
  categories: CategoryItem[];
  services: ServiceItem[];
  galleryItems: GalleryItem[];
  galleryCategories: GalleryCategoryItem[];
  enquiries: EnquiryItem[];
  brands: BrandItem[];
  testimonials: TestimonialItem[];
  banners: BannerItem[];
  seoList: SeoMetadataItem[];
  settings: SiteSettings;
}

const TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "services", label: "Services", icon: Wrench },
  { id: "gallery", label: "Gallery", icon: Images },
  { id: "enquiries", label: "Enquiries", icon: MessageSquare },
  { id: "brands", label: "Brands & Reviews", icon: Award },
  { id: "seo", label: "Banners & SEO", icon: SearchCode },
  { id: "settings", label: "Contacts & Hours", icon: Settings },
];

export function AdminDashboardClient({
  adminEmail,
  stats,
  integrations,
  gbpStatus,
  products,
  categories,
  services,
  galleryItems,
  galleryCategories,
  enquiries,
  brands,
  testimonials,
  banners,
  seoList,
  settings,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [toast, setToast] = useState<string | null>(null);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 4000);
  }

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const integrationRows = [
    {
      label: "Database Engine",
      ok: true,
      detail: integrations.databaseEngine === "postgresql" ? "PostgreSQL / Supabase Connected" : "Local SQLite Active (Postgres Schema Ready)",
    },
    {
      label: "Media Upload Storage",
      ok: true,
      detail:
        integrations.storageEngine === "vercel_blob"
          ? "Vercel Blob CDN Active"
          : integrations.storageEngine === "supabase"
          ? "Supabase Storage Bucket Active"
          : "Local Persistent Disk (/api/media)",
    },
    {
      label: "Google Maps Platform",
      ok: integrations.googleMapsEmbedKeyConfigured,
      detail: integrations.googleMapsEmbedKeyConfigured ? "Google Maps Embed API Key Active" : "Public Embed Fallback Active (Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY for API v1)",
    },
    {
      label: "Google Places Reviews API",
      ok: integrations.googlePlacesConfigured,
      detail: integrations.googlePlacesConfigured ? "Live Google Places Sync Active" : "Awaiting GOOGLE_PLACES_API_KEY + Place ID (4.7/5 Baseline Shown)",
    },
    {
      label: "Google Business Profile API",
      ok: gbpStatus.connected,
      detail: gbpStatus.statusNote,
    },
    {
      label: "Instagram Graph API",
      ok: integrations.instagramConfigured,
      detail: integrations.instagramConfigured ? "Live Feed Active" : "Awaiting INSTAGRAM_ACCESS_TOKEN (Direct @fourlinecar_decors Link Active)",
    },
  ];

  return (
    <div className="min-h-screen bg-[#030509] text-white flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#C4CCD6]/15 bg-[#030509]/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandMark href="/admin" compact />
            <span className="hidden sm:inline-block rounded-sm border border-[#1769FF]/40 bg-[#1769FF]/10 px-2.5 py-1 font-mono-spec text-[10px] uppercase tracking-widest text-[#8FCBFF]">
              Admin Console
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline font-mono-spec text-xs text-[#8994A5]">
              {adminEmail}
            </span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#C4CCD6]/20 bg-[#080D17] px-3.5 py-2 text-xs font-medium text-[#C4CCD6] hover:text-white"
            >
              <span>View Site</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#8FCBFF]" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#C4CCD6]/20 bg-[#080D17] px-3.5 py-2 text-xs font-medium text-white hover:border-[#1769FF]"
            >
              <LogOut className="h-3.5 w-3.5 text-[#8FCBFF]" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="border-b border-[#C4CCD6]/12 bg-[#080D17]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-2.5">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`shrink-0 inline-flex items-center gap-2 rounded-sm px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                  active
                    ? "bg-[#1769FF] text-white"
                    : "text-[#8994A5] hover:text-white hover:bg-[#101722]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-sm border border-[#1769FF] bg-[#080D17] px-5 py-3 text-xs font-medium text-white shadow-[0_0_24px_rgba(23,105,255,0.45)]">
          {toast}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "overview" && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "New Enquiries", value: stats.newEnquiriesCount, sub: `${stats.enquiriesCount} total` },
                { label: "Products Published", value: stats.productsCount, sub: `${categories.length} categories` },
                { label: "Active Services", value: stats.servicesCount, sub: "Confirmed studio list" },
                { label: "Gallery Builds", value: stats.galleryCount, sub: `${stats.brandsCount} brand listings` },
              ].map((kpi) => (
                <div key={kpi.label} className="studio-card rounded-sm p-5 space-y-2">
                  <span className="font-mono-spec text-[10px] uppercase tracking-widest text-[#8FCBFF]">
                    {kpi.label}
                  </span>
                  <p className="font-display text-3xl sm:text-4xl font-semibold text-white">
                    {kpi.value}
                  </p>
                  <p className="text-xs text-[#8994A5]">{kpi.sub}</p>
                </div>
              ))}
            </div>

            <div className="studio-card rounded-sm p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-white uppercase">
                Real-Time Data &amp; API Integration Health
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {integrationRows.map((row) => (
                  <div
                    key={row.label}
                    className="rounded-sm border border-[#C4CCD6]/15 bg-[#030509] p-4 flex items-start gap-3"
                  >
                    {row.ok ? (
                      <CheckCircle2 className="h-4 w-4 text-[#8FCBFF] shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-[#8994A5] shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-white">
                        {row.label}
                      </p>
                      <p className="text-xs text-[#8994A5] mt-1">{row.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "products" && (
          <ProductsManagerPanel
            initialProducts={products}
            initialCategories={categories}
            onToast={notify}
          />
        )}

        {activeTab === "services" && (
          <ServicesManagerPanel initialServices={services} onToast={notify} />
        )}

        {activeTab === "gallery" && (
          <GalleryManagerPanel
            initialItems={galleryItems}
            initialGalleryCategories={galleryCategories}
            onToast={notify}
          />
        )}

        {activeTab === "enquiries" && (
          <EnquiriesManagerPanel
            initialEnquiries={enquiries}
            whatsappNumber={settings.whatsapp_number}
            onToast={notify}
          />
        )}

        {activeTab === "brands" && (
          <BrandsAndTestimonialsPanel
            initialBrands={brands}
            initialTestimonials={testimonials}
            onToast={notify}
          />
        )}

        {activeTab === "seo" && (
          <BannersAndSeoPanel
            initialBanners={banners}
            initialSeo={seoList}
            initialSettings={settings}
            onToast={notify}
          />
        )}

        {activeTab === "settings" && (
          <SettingsAndHoursPanel initialSettings={settings} onToast={notify} />
        )}
      </main>
    </div>
  );
}
