import { Clock, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Reveal } from "@/components/Reveal";
import type { ServiceItem, SiteSettings } from "@/lib/types";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

interface ContactLocationSectionProps {
  settings: SiteSettings;
  services: ServiceItem[];
  liveHoursText?: string[];
  sourcePage?: string;
}

export function ContactLocationSection({
  settings,
  services,
  liveHoursText = [],
  sourcePage = "home",
}: ContactLocationSectionProps) {
  const mapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
  const mapQuery = encodeURIComponent(
    `${settings.business_name}, ${settings.address}`
  );
  const embedSrc = mapsApiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(
        mapsApiKey
      )}&q=${mapQuery}`
    : `https://maps.google.com/maps?q=${mapQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  const hasAdminHours =
    settings.opening_hours_verified && settings.opening_hours.length > 0;
  const hasLiveHours = liveHoursText.length > 0;
  const waHref = buildWhatsAppUrl(buildGeneralEnquiryMessage(), settings.whatsapp_number);

  return (
    <section
      id="contact"
      className="bg-[#FFFFFF] text-[#080B12] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Reveal immediate={sourcePage === "contact"}>
          <div className="space-y-3 max-w-2xl mb-14">
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#0035AD]" />
              <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#0035AD]">
                Contact
              </span>
            </div>
            <h2 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl leading-[0.95] uppercase text-[#080B12]">
              Visit Our Studio
            </h2>
            <p className="text-sm sm:text-base text-[#080B12]/65 leading-relaxed">
              Speak directly with our specialists or visit us at Nehru Stadium Building, VOC Park,
              Coimbatore.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Details & Map */}
          <div className="lg:col-span-6 space-y-10">
            <div className="space-y-8 border-t border-[#080B12]/12 pt-8">
              <div className="flex items-start gap-4">
                <MapPin className="h-4 w-4 text-[#0035AD] shrink-0 mt-1" />
                <div>
                  <h3 className="font-display font-bold text-2xl uppercase text-[#080B12]">
                    {settings.business_name}
                  </h3>
                  <p className="text-sm text-[#080B12]/70 leading-relaxed mt-1">
                    {settings.address}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-[#080B12]/12">
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-2 text-[10px] font-medium tracking-[0.22em] uppercase text-[#0035AD]">
                    <Phone className="h-3.5 w-3.5" />
                    <span>Phone</span>
                  </span>
                  <div className="flex flex-col space-y-1.5 font-mono-spec text-sm">
                    <a
                      href={`tel:${settings.primary_phone.replace(/\s+/g, "")}`}
                      className="text-[#080B12] hover:text-[#0035AD] transition-colors"
                    >
                      {settings.primary_phone}
                    </a>
                    {settings.secondary_phones.map((num) => (
                      <a
                        key={num}
                        href={`tel:${num.replace(/\s+/g, "")}`}
                        className="text-[#080B12]/65 hover:text-[#0035AD] transition-colors"
                      >
                        {num}
                      </a>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <span className="inline-flex items-center gap-2 text-[10px] font-medium tracking-[0.22em] uppercase text-[#0035AD]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Hours</span>
                  </span>
                  {hasLiveHours ? (
                    <ul className="space-y-1 text-xs text-[#080B12]/75">
                      {liveHoursText.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  ) : hasAdminHours ? (
                    <ul className="space-y-1 text-xs text-[#080B12]/75">
                      {settings.opening_hours.map((entry) => (
                        <li key={entry.day} className="flex justify-between gap-3">
                          <span className="text-[#080B12]/50">{entry.day}</span>
                          <span>
                            {entry.closed ? "Closed" : `${entry.open} – ${entry.close}`}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs leading-relaxed text-[#080B12]/65">
                      Call{" "}
                      <a
                        href={`tel:${settings.primary_phone.replace(/\s+/g, "")}`}
                        className="text-[#0035AD] underline"
                      >
                        {settings.primary_phone}
                      </a>{" "}
                      or message on WhatsApp to confirm today&apos;s bay availability.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={settings.google_maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-[#080B12]/20 px-5 py-3 text-[11px] font-medium tracking-[0.18em] uppercase text-[#080B12] hover:border-[#080B12] transition-colors"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>Directions</span>
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#0035AD] px-5 py-3 text-[11px] font-medium tracking-[0.18em] uppercase text-[#FFFFFF] hover:bg-[#080B12] transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="overflow-hidden bg-[#F5F5F3]">
              <iframe
                title="4 LINE CAR DECORS Google Maps Location"
                src={embedSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-72 sm:h-80 w-full border-0 grayscale-[0.35]"
              />
            </div>
          </div>

          {/* Right: Minimalist Enquiry Form */}
          <div className="lg:col-span-6">
            <EnquiryForm services={services} sourcePage={sourcePage} />
          </div>
        </div>
      </div>
    </section>
  );
}
