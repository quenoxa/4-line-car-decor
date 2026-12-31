import type { SiteSettings, ServiceItem } from "@/lib/types";
import { getSiteBaseUrl } from "@/lib/site-url";

interface StructuredDataProps {
  settings: SiteSettings;
  services: ServiceItem[];
}

export function StructuredData({ settings, services }: StructuredDataProps) {
  const siteUrl = getSiteBaseUrl();

  const dayMap: Record<string, string> = {
    Monday: "Monday",
    Tuesday: "Tuesday",
    Wednesday: "Wednesday",
    Thursday: "Thursday",
    Friday: "Friday",
    Saturday: "Saturday",
    Sunday: "Sunday",
  };

  const openingHoursSpecification =
    settings.opening_hours_verified && settings.opening_hours.length > 0
      ? settings.opening_hours
          .filter((entry) => !entry.closed && entry.open && entry.close)
          .map((entry) => ({
            "@type": "OpeningHoursSpecification",
            dayOfWeek: dayMap[entry.day] || entry.day,
            opens: entry.open,
            closes: entry.close,
          }))
      : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["AutoRepair", "AutomotiveBusiness", "LocalBusiness"],
    name: settings.business_name,
    description:
      "Premium car accessories and customization showroom in Coimbatore offering tailored seat covers, car audio systems, Android infotainment, LED lighting, sun control films, and modification services.",
    url: siteUrl,
    image: `${siteUrl}${settings.hero_image_url || "/images/hero-porsche-911.jpg"}`,
    telephone: settings.primary_phone,
    sameAs: [settings.instagram_url],
    address: {
      "@type": "PostalAddress",
      streetAddress: "Nehru Stadium Building, Shop No. 5, VOC Park",
      addressLocality: "Coimbatore",
      addressRegion: "TN",
      postalCode: "641018",
      addressCountry: "IN",
    },
    areaServed: {
      "@type": "City",
      name: "Coimbatore",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: settings.google_rating_baseline,
      reviewCount: settings.google_review_count_baseline,
      bestRating: 5,
      worstRating: 1,
    },
    ...(openingHoursSpecification ? { openingHoursSpecification } : {}),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Automotive Accessories & Customization Services",
      itemListElement: services.map((svc) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: svc.name,
          description: svc.short_description,
          url: `${siteUrl}/services/${svc.slug}`,
        },
      })),
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
