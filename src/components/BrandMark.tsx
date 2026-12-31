import Link from "next/link";

interface BrandMarkProps {
  href?: string;
  compact?: boolean;
  inverse?: boolean;
}

export function BrandMark({
  href = "/",
  compact = false,
  inverse = false,
}: BrandMarkProps) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-3 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#0035AD]"
      aria-label="4 LINE CAR DECORS Home"
    >
      {/* Minimalist four-bar architectural line emblem */}
      <svg
        width={compact ? "24" : "28"}
        height={compact ? "24" : "28"}
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="5"
          width="24"
          height="2"
          fill={inverse ? "#FFFFFF" : "#080B12"}
        />
        <rect
          x="2"
          y="10.5"
          width="17"
          height="2"
          fill={inverse ? "#F4E11B" : "#0035AD"}
        />
        <rect
          x="7"
          y="16"
          width="19"
          height="2"
          fill={inverse ? "#FFFFFF" : "#080B12"}
        />
        <rect
          x="2"
          y="21.5"
          width="24"
          height="2"
          fill={inverse ? "#F4E11B" : "#0035AD"}
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold uppercase tracking-[0.08em] leading-none ${
            inverse ? "text-[#FFFFFF]" : "text-[#080B12]"
          } ${compact ? "text-xl sm:text-[22px]" : "text-2xl sm:text-[26px]"}`}
        >
          4 LINE
        </span>
        <span
          className={`text-[9px] font-medium uppercase tracking-[0.3em] mt-0.5 ${
            inverse ? "text-[#FFFFFF]/65" : "text-[#080B12]/60"
          }`}
        >
          Car Decors
        </span>
      </span>
    </Link>
  );
}
