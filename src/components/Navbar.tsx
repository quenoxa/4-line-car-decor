"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, MapPin, Menu, MessageCircle, Phone, X } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { InstagramIcon } from "@/components/Icons";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

interface NavbarProps {
  whatsappNumber: string;
  primaryPhone: string;
  address: string;
  instagramUrl: string;
  instagramHandle: string;
}

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/#about" },
  { label: "Services", href: "/services" },
  { label: "Products", href: "/products" },
  { label: "Gallery", href: "/gallery" },
  { label: "Reviews", href: "/#reviews" },
  { label: "Contact", href: "/contact" },
];

export function Navbar({
  whatsappNumber,
  primaryPhone,
  address,
  instagramUrl,
  instagramHandle,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const whatsappHref = buildWhatsAppUrl(buildGeneralEnquiryMessage(), whatsappNumber);

  // On Home, use transparent Royal Blue hero header transitioning to crisp Royal Blue on scroll.
  // On inner white pages, keep clean solid Royal Blue so typography always stays high-contrast.
  const headerTone = isHome && !scrolled
    ? "bg-transparent border-b border-transparent"
    : "bg-[#0035AD]/95 backdrop-blur-md border-b border-[#FFFFFF]/15 shadow-[0_6px_24px_rgba(8,11,18,0.18)]";

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${headerTone}`}
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex h-[76px] items-center justify-between gap-4">
            {/* LEFT: Brand Logo + COIMBATORE Location */}
            <div className="flex items-center gap-4 shrink-0">
              <BrandMark compact inverse />
              <span
                aria-hidden="true"
                className="hidden xl:inline-block h-6 w-[1px] bg-[#FFFFFF]/25"
              />
              <span className="hidden xl:inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.22em] uppercase text-[#FFFFFF]/80">
                <MapPin className="h-3 w-3 text-[#F4E11B]" />
                <span>Coimbatore</span>
              </span>
            </div>

            {/* CENTER: Compact Editorial Navigation */}
            <nav
              aria-label="Main Navigation"
              className="hidden lg:flex items-center gap-6 xl:gap-7"
            >
              {NAV_LINKS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : !item.href.startsWith("/#") && pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`relative py-1 text-[11px] font-medium tracking-[0.16em] uppercase transition-colors duration-200 ${
                      isActive
                        ? "text-[#F4E11B]"
                        : "text-[#FFFFFF]/85 hover:text-[#F4E11B]"
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute -bottom-1 left-0 right-0 h-[2px] bg-[#F4E11B]" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* RIGHT: Yellow WhatsApp Enquiry CTA + Mobile Toggle */}
            <div className="flex items-center gap-3 shrink-0">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group hidden sm:inline-flex items-center gap-2 rounded-full bg-[#F4E11B] text-[#0035AD] px-4 py-2 text-[11px] font-bold tracking-[0.12em] uppercase transition-all duration-200 hover:bg-[#FFFFFF] hover:text-[#0035AD]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp Enquiry</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-[#FFFFFF]/30 text-[#FFFFFF] hover:border-[#F4E11B] hover:text-[#F4E11B] transition-colors"
                aria-label="Open menu"
                aria-expanded={mobileOpen}
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Royal Blue Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#0035AD] text-[#FFFFFF] lg:hidden flex flex-col"
          >
            <div className="flex h-[76px] items-center justify-between px-5 border-b border-[#FFFFFF]/15">
              <BrandMark compact inverse />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#FFFFFF]/30 text-[#FFFFFF]"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col justify-between gap-10">
              <nav aria-label="Mobile Navigation" className="flex flex-col">
                {NAV_LINKS.map((item, idx) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between py-4 border-b border-[#FFFFFF]/15 font-display text-3xl font-bold uppercase tracking-[0.04em] text-[#FFFFFF] hover:text-[#F4E11B] transition-colors"
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="font-mono-spec text-[11px] font-medium text-[#F4E11B]">
                        0{idx + 1}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[#F4E11B]" />
                  </Link>
                ))}
              </nav>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3 text-xs text-[#FFFFFF]/80">
                  <MapPin className="h-4 w-4 text-[#F4E11B] shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{address}</p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 pt-1">
                  <a
                    href={`tel:${primaryPhone.replace(/\s+/g, "")}`}
                    className="flex items-center justify-center gap-2 rounded-full border border-[#FFFFFF]/35 py-3.5 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#FFFFFF]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#F4E11B]" />
                    <span>Call {primaryPhone}</span>
                  </a>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-full bg-[#F4E11B] py-3.5 text-[11px] font-bold tracking-[0.16em] uppercase text-[#0035AD]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp Enquiry</span>
                  </a>
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 pt-2 text-[11px] tracking-[0.14em] uppercase text-[#FFFFFF]/70 hover:text-[#F4E11B]"
                  >
                    <InstagramIcon className="h-3.5 w-3.5" />
                    <span>{instagramHandle}</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
