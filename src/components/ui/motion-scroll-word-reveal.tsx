"use client";

import { Fragment, useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";

export interface RevealWordToken {
  text: string;
  highlight?: boolean;
}

const REST_OPACITY = 0.15;
const REVEAL_SPAN = 0.82;
const WORD_WINDOW = 0.18;

function getWordRange(index: number, count: number) {
  const start = count <= 1 ? 0 : (index / (count - 1)) * REVEAL_SPAN;
  return { start, end: Math.min(1, start + WORD_WINDOW) };
}

export function getWordOpacity(
  progress: number,
  { start, end }: { start: number; end: number },
  rest = REST_OPACITY
) {
  if (progress <= start) return rest;
  if (progress >= end) return 1;
  const t = (progress - start) / (end - start);
  return rest + (1 - rest) * t;
}

function Word({
  children,
  progress,
  index,
  count,
  reducedMotion,
  highlight,
}: {
  children: string;
  progress: MotionValue<number>;
  index: number;
  count: number;
  reducedMotion: boolean;
  highlight?: boolean;
}) {
  const range = getWordRange(index, count);
  const opacity = useTransform(progress, (value) => getWordOpacity(value, range));

  return (
    <motion.span
      aria-hidden="true"
      className={highlight ? "font-semibold text-[#F4E11B]" : "text-[#FFFFFF]"}
      style={reducedMotion ? { opacity: 1 } : { opacity }}
    >
      {children}
    </motion.span>
  );
}

interface ScrollWordRevealProps {
  tokens: RevealWordToken[];
  kicker?: string;
  subtitle?: string;
  className?: string;
}

export function ScrollWordReveal({
  tokens,
  kicker = "Scroll to reveal",
  subtitle,
  className = "",
}: ScrollWordRevealProps) {
  const targetRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end end"],
  });

  const fullText = tokens.map((t) => t.text).join(" ");

  return (
    /* Outer scroll track: pins the stage cleanly while the user scrolls through it */
    <div ref={targetRef} className={`relative h-[220vh] w-full ${className}`}>
      <div className="sticky top-0 flex min-h-[100svh] items-center py-24">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left: Vertical Progress Bar + Editorial Kicker */}
            <div className="lg:col-span-3 pt-2 flex items-start gap-5">
              <div
                className="relative w-[3px] h-28 sm:h-36 bg-[#FFFFFF]/20 overflow-hidden shrink-0 mt-0.5 rounded-full"
                aria-hidden="true"
              >
                <motion.span
                  className="block w-full h-full bg-[#F4E11B] origin-top"
                  style={{ scaleY: reducedMotion ? 1 : scrollYProgress }}
                />
              </div>

              <div className="space-y-3">
                <span className="inline-block text-[11px] font-medium tracking-[0.28em] uppercase text-[#F4E11B]">
                  {kicker}
                </span>
                <div className="h-[1px] w-10 bg-[#F4E11B]" />
                {subtitle && (
                  <p className="text-xs leading-relaxed text-[#FFFFFF]/65 max-w-[200px]">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            {/* Right: Pinned Word-by-Word Scroll Reveal Paragraph */}
            <div className="lg:col-span-9">
              <p
                aria-label={fullText}
                className="font-sans font-normal text-2xl sm:text-4xl lg:text-[46px] leading-[1.24] tracking-[-0.015em]"
              >
                {tokens.map((token, index) => (
                  <Fragment key={`${token.text}-${index}`}>
                    <Word
                      progress={scrollYProgress}
                      index={index}
                      count={tokens.length}
                      reducedMotion={!!reducedMotion}
                      highlight={token.highlight}
                    >
                      {token.text}
                    </Word>
                    {index < tokens.length - 1 ? " " : null}
                  </Fragment>
                ))}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ScrollWordReveal;
