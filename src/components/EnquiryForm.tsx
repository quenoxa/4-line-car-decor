"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, MessageCircle, Send } from "lucide-react";
import type { ServiceItem } from "@/lib/types";

interface EnquiryFormProps {
  services: ServiceItem[];
  sourcePage?: string;
  defaultInterest?: string;
}

export function EnquiryForm({
  services,
  sourcePage = "home",
  defaultInterest = "",
}: EnquiryFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [interest, setInterest] = useState(defaultInterest);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{
    enquiryId: number | null;
    whatsappUrl: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: name,
          phone,
          vehicle_model: vehicleModel,
          service_or_product: interest,
          message,
          source_page: sourcePage,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        enquiryId?: number | null;
        whatsappUrl?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Unable to submit enquiry.");
      }
      setSuccessData({
        enquiryId: data.enquiryId ?? null,
        whatsappUrl: data.whatsappUrl || "https://wa.me/918667750732",
      });
      setName("");
      setPhone("");
      setVehicleModel("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="border-t border-[#080B12]/12 pt-8">
      <div className="mb-8 space-y-2">
        <span className="text-[10px] font-medium tracking-[0.24em] uppercase text-[#0035AD]">
          Enquiry Desk
        </span>
        <h3 className="font-display font-bold text-3xl sm:text-4xl uppercase text-[#080B12]">
          Request a Quote
        </h3>
        <p className="text-sm text-[#080B12]/65">
          Share your vehicle model and upgrade requirements for pricing and scheduling.
        </p>
      </div>

      {successData ? (
        <div className="border-t border-b border-[#080B12]/12 py-8 space-y-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-[#0035AD] shrink-0 mt-0.5" />
            <div>
              <h4 className="font-display font-bold text-2xl uppercase text-[#080B12]">
                Enquiry Recorded{successData.enquiryId ? ` (#${successData.enquiryId})` : ""}
              </h4>
              <p className="text-sm text-[#080B12]/65 mt-1">
                For the fastest response and photos of compatible options, continue on WhatsApp.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={successData.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 bg-[#0035AD] text-[#FFFFFF] px-5 py-3.5 text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-[#080B12] transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Continue on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => setSuccessData(null)}
              className="inline-flex items-center justify-center border border-[#080B12]/20 px-5 py-3.5 text-[11px] font-medium tracking-[0.18em] uppercase text-[#080B12] hover:border-[#080B12]"
            >
              Send Another
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-[#080B12] text-[#F4E11B] px-4 py-3 text-xs">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="enquiry-name"
                className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#080B12]/55 mb-2"
              >
                Full Name *
              </label>
              <input
                id="enquiry-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full border-b border-[#080B12]/25 bg-transparent py-2.5 text-sm text-[#080B12] placeholder-[#080B12]/35 focus:border-[#0035AD] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="enquiry-phone"
                className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#080B12]/55 mb-2"
              >
                Phone / WhatsApp *
              </label>
              <input
                id="enquiry-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
                className="w-full border-b border-[#080B12]/25 bg-transparent py-2.5 text-sm text-[#080B12] placeholder-[#080B12]/35 focus:border-[#0035AD] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="enquiry-vehicle"
                className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#080B12]/55 mb-2"
              >
                Car Make &amp; Model
              </label>
              <input
                id="enquiry-vehicle"
                type="text"
                value={vehicleModel}
                onChange={(e) => setVehicleModel(e.target.value)}
                placeholder="e.g. Creta, Virtus, Fortuner"
                className="w-full border-b border-[#080B12]/25 bg-transparent py-2.5 text-sm text-[#080B12] placeholder-[#080B12]/35 focus:border-[#0035AD] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="enquiry-interest"
                className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#080B12]/55 mb-2"
              >
                Service / Interest
              </label>
              <select
                id="enquiry-interest"
                value={interest}
                onChange={(e) => setInterest(e.target.value)}
                className="w-full border-b border-[#080B12]/25 bg-transparent py-2.5 text-sm text-[#080B12] focus:border-[#0035AD] focus:outline-none"
              >
                <option value="">Select service or category</option>
                {services.map((s) => (
                  <option key={s.slug} value={s.name}>
                    {s.name}
                  </option>
                ))}
                <option value="Complete Car Customization">Complete Car Customization</option>
                <option value="General Product Enquiry">General Product Enquiry</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="enquiry-message"
              className="block text-[10px] font-medium tracking-[0.2em] uppercase text-[#080B12]/55 mb-2"
            >
              Requirements &amp; Notes
            </label>
            <textarea
              id="enquiry-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us about your planned upgrades..."
              className="w-full border-b border-[#080B12]/25 bg-transparent py-2.5 text-sm text-[#080B12] placeholder-[#080B12]/35 focus:border-[#0035AD] focus:outline-none resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2.5 bg-[#080B12] text-[#FFFFFF] px-8 py-4 text-[11px] font-medium tracking-[0.2em] uppercase transition-colors hover:bg-[#0035AD] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                <span>Submit Enquiry</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
