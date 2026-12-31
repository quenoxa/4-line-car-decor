"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Lock, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Sign in failed.");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#030509] flex flex-col justify-between p-4 sm:p-8 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-80 w-[640px] rounded-full bg-[#1769FF]/15 blur-[140px]"
      />

      <div className="relative z-10 flex items-center justify-between max-w-6xl mx-auto w-full">
        <BrandMark />
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono-spec uppercase tracking-widest text-[#8994A5] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Public Showroom</span>
        </Link>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-md my-auto py-12">
        <div className="studio-card rounded-sm p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#1769FF]/50 bg-[#1769FF]/15 text-[#8FCBFF]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-white uppercase pt-1">
              Showroom Admin Console
            </h1>
            <p className="text-xs text-[#8994A5] leading-relaxed">
              Authorized staff access for 4 LINE CAR DECORS inventory, gallery builds,
              enquiries, verified hours, and SEO settings.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-sm border border-[#8FCBFF]/40 bg-[#1769FF]/15 px-4 py-3 text-xs text-white">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="admin-email"
                className="block font-mono-spec text-[11px] uppercase tracking-[0.18em] text-[#C4CCD6] mb-2"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@fourlinecardecors.in"
                className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-4 py-3 text-sm text-white placeholder-[#8994A5]/50 focus:border-[#1769FF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block font-mono-spec text-[11px] uppercase tracking-[0.18em] text-[#C4CCD6] mb-2"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-4 py-3 text-sm text-white placeholder-[#8994A5]/50 focus:border-[#1769FF] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-sm bg-[#1769FF] px-6 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase text-white shadow-[0_0_24px_rgba(23,105,255,0.45)] hover:bg-[#1769FF]/90 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <p className="relative z-10 text-center font-mono-spec text-[11px] text-[#8994A5]/70">
        Protected by HttpOnly signed sessions &amp; origin verification.
      </p>
    </main>
  );
}
