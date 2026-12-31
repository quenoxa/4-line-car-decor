import { Reveal } from "@/components/Reveal";
import { AboutGalleryReel } from "@/components/home/AboutGalleryReel";
import {
  ScrollWordReveal,
  type RevealWordToken,
} from "@/components/ui/motion-scroll-word-reveal";
import type { SiteSettings } from "@/lib/types";

interface AboutSectionProps {
  settings: SiteSettings;
}

const STUDIO_STANDARDS = [
  {
    code: "01",
    title: "Curated Accessories",
    detail: "Selected cabin, acoustic, lighting, and exterior hardware for discerning drivers.",
  },
  {
    code: "02",
    title: "Tailored Fitment",
    detail: "Every upgrade is planned around your exact vehicle platform and daily usage.",
  },
  {
    code: "03",
    title: "Clean Installation",
    detail: "Coupler-friendly wiring, neat trim alignment, and factory-clean finishing.",
  },
  {
    code: "04",
    title: "VOC Park Studio",
    detail: "Transparent showroom guidance at Nehru Stadium Building, Coimbatore – 641018.",
  },
];

const ABOUT_TOKENS: RevealWordToken[] = [
  { text: "At" },
  { text: "4", highlight: true },
  { text: "LINE", highlight: true },
  { text: "CAR", highlight: true },
  { text: "DECORS,", highlight: true },
  { text: "we" },
  { text: "transform" },
  { text: "everyday" },
  { text: "drives" },
  { text: "into" },
  { text: "refined" },
  { text: "automotive" },
  { text: "experiences." },
  { text: "Located" },
  { text: "at" },
  { text: "Nehru" },
  { text: "Stadium" },
  { text: "Building," },
  { text: "VOC" },
  { text: "Park," },
  { text: "Coimbatore," },
  { text: "our" },
  { text: "studio" },
  { text: "specializes" },
  { text: "in" },
  { text: "precision", highlight: true },
  { text: "installation,", highlight: true },
  { text: "custom", highlight: true },
  { text: "seat", highlight: true },
  { text: "covers,", highlight: true },
  { text: "signature", highlight: true },
  { text: "lighting,", highlight: true },
  { text: "and" },
  { text: "acoustic", highlight: true },
  { text: "audio", highlight: true },
  { text: "upgrades", highlight: true },
  { text: "—" },
  { text: "crafted" },
  { text: "with" },
  { text: "obsessive" },
  { text: "attention" },
  { text: "to" },
  { text: "finishing" },
  { text: "and" },
  { text: "respect" },
  { text: "for" },
  { text: "your" },
  { text: "vehicle." },
];

export function AboutSection({ settings }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="bg-[#0035AD] text-[#FFFFFF] overflow-x-clip"
    >
      {/* Sticky Pinned Word-by-Word Scroll Reveal */}
      <ScrollWordReveal
        kicker="About Us"
        subtitle={`${settings.business_name} — Coimbatore, Tamil Nadu`}
        tokens={ABOUT_TOKENS}
      />

      <div className="pb-24 sm:pb-32 space-y-20 lg:space-y-24 overflow-hidden">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          {/* Quiet 4-Column Standards Row */}
          <Reveal delay={0.1}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pt-12 border-t border-[#FFFFFF]/20">
              {STUDIO_STANDARDS.map((item) => (
                <div key={item.code} className="space-y-3">
                  <span className="font-mono-spec text-[11px] tracking-[0.2em] text-[#F4E11B]">
                    {item.code}
                  </span>
                  <h3 className="font-display font-bold text-2xl uppercase tracking-[0.03em] text-[#FFFFFF]">
                    {item.title}
                  </h3>
                  <p className="text-sm font-light leading-relaxed text-[#FFFFFF]/75">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Full-bleed Staggered Scrolling Gallery Reel */}
        <AboutGalleryReel whatsappNumber={settings.whatsapp_number} />
      </div>
    </section>
  );
}
