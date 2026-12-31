import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import {
  adminGetAllBanners,
  adminGetAllBrands,
  adminGetAllCategories,
  adminGetAllEnquiries,
  adminGetAllGalleryCategories,
  adminGetAllGalleryItems,
  adminGetAllProducts,
  adminGetAllSeo,
  adminGetAllServices,
  adminGetAllTestimonials,
  adminGetOverviewStats,
  adminGetSiteSettings,
} from "@/lib/data";
import {
  getGoogleBusinessProfileStatus,
  getIntegrationStatusOverview,
} from "@/lib/integrations";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Console",
  robots: { index: false, follow: false },
};

async function AdminPageLoader() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [
    stats,
    settings,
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
    gbpStatus,
  ] = await Promise.all([
    adminGetOverviewStats(),
    adminGetSiteSettings(),
    adminGetAllProducts(),
    adminGetAllCategories(),
    adminGetAllServices(),
    adminGetAllGalleryItems(),
    adminGetAllGalleryCategories(),
    adminGetAllEnquiries(),
    adminGetAllBrands(),
    adminGetAllTestimonials(),
    adminGetAllBanners(),
    adminGetAllSeo(),
    getGoogleBusinessProfileStatus(),
  ]);

  const integrations = getIntegrationStatusOverview(settings);

  return (
    <AdminDashboardClient
      adminEmail={session.sub}
      stats={stats}
      integrations={integrations}
      gbpStatus={gbpStatus}
      products={products}
      categories={categories}
      services={services}
      galleryItems={galleryItems}
      galleryCategories={galleryCategories}
      enquiries={enquiries}
      brands={brands}
      testimonials={testimonials}
      banners={banners}
      seoList={seoList}
      settings={settings}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#030509] flex items-center justify-center font-mono-spec text-xs uppercase tracking-[0.24em] text-[#8994A5]">
          Authenticating Showroom Console...
        </div>
      }
    >
      <AdminPageLoader />
    </Suspense>
  );
}
