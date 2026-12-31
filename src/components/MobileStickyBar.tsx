"use client";

import { MessageCircle, Phone } from "lucide-react";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

interface MobileStickyBarProps {
  primaryPhone: string;
  whatsappNumber: string;
}

export function MobileStickyBar({ primaryPhone, whatsappNumber }: MobileStickyBarProps) {
  const waHref = buildWhatsAppUrl(buildGeneralEnquiryMessage(), whatsappNumber);

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-[#080B12]/12 bg-[#FFFFFF] px-4 py-2.5">
      <div className="grid grid-cols-2 gap-2.5">
        <a
          href={`tel:${primaryPhone.replace(/\s+/g, "")}`}
          className="flex items-center justify-center gap-2 border border-[#080B12]/20 bg-[#FFFFFF] py-3 text-[11px] font-medium tracking-[0.16em] uppercase text-[#080B12]"
        >
          <Phone className="h-3.5 w-3.5" />
          <span>Call</span>
        </a>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 bg-[#0035AD] py-3 text-[11px] font-medium tracking-[0.16em] uppercase text-[#FFFFFF]"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          <span>WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
