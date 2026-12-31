import { ArrowUpRight, Star } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import type { ReviewsIntegrationPayload } from "@/lib/types";

interface ReviewsSectionProps {
  reviewsData: ReviewsIntegrationPayload;
}

export function ReviewsSection({ reviewsData }: ReviewsSectionProps) {
  const hasAuthenticReviews =
    reviewsData.liveReviews.length > 0 || reviewsData.verifiedReviews.length > 0;

  return (
    <section
      id="reviews"
      className="bg-[#080B12] text-[#FFFFFF] py-20 sm:py-28 border-b border-[#FFFFFF]/10"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Rating Summary */}
            <div className="lg:col-span-4 space-y-5">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#F4E11B]" />
                <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#F4E11B]">
                  Testimonials
                </span>
              </div>

              <div className="flex items-baseline gap-3">
                <span className="font-display font-bold text-7xl sm:text-8xl leading-none text-[#FFFFFF]">
                  {reviewsData.rating.toFixed(1)}
                </span>
                <span className="font-display text-3xl text-[#FFFFFF]/40">/ 5</span>
              </div>

              <div
                className="flex items-center gap-1.5"
                aria-label={`Rated ${reviewsData.rating} out of 5`}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(reviewsData.rating)
                        ? "fill-[#F4E11B] text-[#F4E11B]"
                        : "text-[#FFFFFF]/20"
                    }`}
                  />
                ))}
              </div>

              <p className="text-sm text-[#FFFFFF]/70">
                Based on {reviewsData.reviewCount} verified Google Reviews.
              </p>
            </div>

            {/* Right Editorial Narrative & Action */}
            <div className="lg:col-span-8 lg:border-l lg:border-[#FFFFFF]/12 lg:pl-12 space-y-6">
              <h2 className="font-display font-bold text-4xl sm:text-5xl leading-[1] uppercase text-[#FFFFFF]">
                Authentic Customer Feedback
              </h2>
              <p className="text-base font-light leading-relaxed text-[#FFFFFF]/75 max-w-2xl">
                {reviewsData.integrationNote} 4 LINE CAR DECORS publishes only verified
                Google Reviews and never fabricates testimonials.
              </p>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <a
                  href={reviewsData.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#F4E11B] text-[#080B12] px-6 py-3.5 text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors hover:bg-[#FFFFFF]"
                >
                  <span>View Google Reviews</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <span className="text-[11px] tracking-[0.18em] uppercase text-[#FFFFFF]/45">
                  {reviewsData.dataSource === "live_google_places"
                    ? "Live Places API Active"
                    : "Verified Listing Baseline"}
                </span>
              </div>
            </div>
          </div>
        </Reveal>

        {hasAuthenticReviews && (
          <div className="mt-16 pt-12 border-t border-[#FFFFFF]/12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {reviewsData.liveReviews.map((rev, idx) => (
              <article key={`gp-${idx}`} className="flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < rev.rating
                            ? "fill-[#F4E11B] text-[#F4E11B]"
                            : "text-[#FFFFFF]/20"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm font-light leading-relaxed text-[#FFFFFF]/80">
                    &ldquo;{rev.text}&rdquo;
                  </p>
                </div>
                <div className="pt-4 border-t border-[#FFFFFF]/12 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#FFFFFF]">{rev.authorName}</span>
                  <span className="text-[#FFFFFF]/45">{rev.relativeTimeDescription}</span>
                </div>
              </article>
            ))}

            {reviewsData.verifiedReviews.map((rev) => (
              <article key={`db-${rev.id}`} className="flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < rev.rating
                            ? "fill-[#F4E11B] text-[#F4E11B]"
                            : "text-[#FFFFFF]/20"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm font-light leading-relaxed text-[#FFFFFF]/80">
                    &ldquo;{rev.review_text}&rdquo;
                  </p>
                </div>
                <div className="pt-4 border-t border-[#FFFFFF]/12 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#FFFFFF]">{rev.author_name}</span>
                  {rev.source_url ? (
                    <a
                      href={rev.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#F4E11B] hover:underline"
                    >
                      Verify
                    </a>
                  ) : (
                    <span className="text-[#FFFFFF]/45">{rev.review_date}</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
