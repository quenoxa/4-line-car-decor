import Link from "next/link";
import { MapPin, MessageCircle, Phone, ArrowUpRight, Shield } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { InstagramIcon } from "@/components/Icons";
import type { ServiceItem, SiteSettings } from "@/lib/types";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

interface FooterProps {
  settings: SiteSettings;
  services: ServiceItem[];
}

async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

export function Footer({ settings, services }: FooterProps) {
  const whatsappHref = buildWhatsAppUrl(
    buildGeneralEnquiryMessage(),
    settings.whatsapp_number
  );

  return (
    <footer className="bg-[#080B12] text-[#FFFFFF] pt-20 pb-28 md:pb-14">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-10 pb-16 border-b border-[#FFFFFF]/12">
          {/* Brand Summary */}
          <div className="lg:col-span-4 space-y-5">
            <BrandMark inverse />
            <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#F4E11B]">
              {settings.tagline}
            </p>
            <p className="text-sm leading-relaxed text-[#FFFFFF]/65 max-w-sm">
              Coimbatore&apos;s automotive accessories and customization studio dedicated to
              precision fitment, refined cabin upgrades, and clean installation standards.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#0035AD] px-4 py-2.5 text-[11px] font-medium tracking-[0.16em] uppercase text-[#FFFFFF] hover:bg-[#F4E11B] hover:text-[#080B12] transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#FFFFFF]/20 px-4 py-2.5 text-[11px] font-medium tracking-[0.16em] uppercase text-[#FFFFFF]/80 hover:border-[#FFFFFF] hover:text-[#FFFFFF] transition-colors"
              >
                <InstagramIcon className="h-3.5 w-3.5" />
                <span>{settings.instagram_handle}</span>
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[10px] font-medium tracking-[0.24em] uppercase text-[#FFFFFF]/45">
              Navigation
            </h3>
            <ul className="space-y-3 text-sm text-[#FFFFFF]/75">
              {[
                { label: "Home", href: "/" },
                { label: "Services", href: "/services" },
                { label: "About", href: "/#about" },
                { label: "Products", href: "/products" },
                { label: "Gallery", href: "/gallery" },
                { label: "Reviews", href: "/#reviews" },
                { label: "Contact", href: "/contact" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-[#F4E11B]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[10px] font-medium tracking-[0.24em] uppercase text-[#FFFFFF]/45">
              Disciplines
            </h3>
            <ul className="grid grid-cols-1 gap-2.5 text-sm text-[#FFFFFF]/70">
              {services.slice(0, 8).map((svc) => (
                <li key={svc.slug}>
                  <Link
                    href={`/services/${svc.slug}`}
                    className="transition-colors hover:text-[#F4E11B] line-clamp-1"
                  >
                    {svc.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Location */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[10px] font-medium tracking-[0.24em] uppercase text-[#FFFFFF]/45">
              Showroom
            </h3>
            <div className="space-y-4 text-sm text-[#FFFFFF]/75">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#F4E11B] shrink-0 mt-1" />
                <p className="leading-relaxed">{settings.address}</p>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-[#F4E11B] shrink-0 mt-1" />
                <div className="flex flex-col space-y-1 font-mono-spec text-xs">
                  <a
                    href={`tel:${settings.primary_phone.replace(/\s+/g, "")}`}
                    className="text-[#FFFFFF] hover:text-[#F4E11B] transition-colors"
                  >
                    {settings.primary_phone}
                  </a>
                  {settings.secondary_phones.map((num) => (
                    <a
                      key={num}
                      href={`tel:${num.replace(/\s+/g, "")}`}
                      className="text-[#FFFFFF]/60 hover:text-[#F4E11B] transition-colors"
                    >
                      {num}
                    </a>
                  ))}
                </div>
              </div>
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 pt-1 text-[11px] font-medium tracking-[0.18em] uppercase text-[#F4E11B] hover:text-[#FFFFFF] transition-colors"
              >
                <span>Google Maps</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#FFFFFF]/50">
          <p>
            © <CopyrightYear /> {settings.business_name}. All rights reserved. Coimbatore, Tamil Nadu.
          </p>
          <div className="flex items-center gap-6">
            <span>4.7 / 5 Google Rating</span>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 text-[#FFFFFF]/50 hover:text-[#F4E11B] transition-colors"
            >
              <Shield className="h-3 w-3" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
