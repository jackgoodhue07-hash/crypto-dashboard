"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";

type AffiliatePayload = {
  code: string;         // unique code for the signed-in user
  link: string;         // full URL with that code
  referrals?: number;   // optional: how many paid signups (if your API supports it)
  earned?: number;      // optional: total earned (if your API supports it)
};

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // no-op
    }
  }

  return (
    <button
      onClick={copy}
      className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white/80 hover:bg-white/10"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export default function AffiliatePage() {
  const { status } = useSession();
  const [data, setData] = useState<AffiliatePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string>("");

  useEffect(() => {
    async function load() {
      try {
        setErr("");
        setLoading(true);

        const res = await fetch("/api/affiliate", { cache: "no-store" });
        const json = (await res.json().catch(() => null)) as AffiliatePayload | null;

        if (!res.ok || !json?.link || !json?.code) {
          setData(null);
          setErr("Could not load your affiliate info. Please refresh and try again.");
          return;
        }

        setData(json);
      } catch {
        setData(null);
        setErr("Could not load your affiliate info. Please refresh and try again.");
      } finally {
        setLoading(false);
      }
    }

    if (status === "authenticated") load();
    else setLoading(false);
  }, [status]);

  const shareText = useMemo(() => {
    const link = data?.link || "";
    return `Crypto Dashboard — a premium crypto dashboard with live top 25 data, simple indicators, and a beginner-friendly view. Get access here: ${link}`;
  }, [data?.link]);

  const shortText = useMemo(() => {
    const link = data?.link || "";
    return `Crypto Dashboard ($19.99/mo) — simple crypto signals + top 25 live data. ${link}`;
  }, [data?.link]);

  if (status === "loading" || loading) {
    return (
      <main className="min-h-screen bg-black text-white">
        <div className="mx-auto max-w-4xl px-6 py-12">
          <div className="text-white/60">Loading…</div>
        </div>
      </main>
    );
  }

  if (status !== "authenticated") {
    return (
      <main className="min-h-screen bg-black text-white">
        <div className="mx-auto max-w-4xl px-6 py-12">
          <h1 className="text-3xl font-semibold">Affiliate Program</h1>
          <p className="mt-4 text-white/70">
            Please sign in to get your unique affiliate link.
          </p>
          <a
            href="/login"
            className="mt-6 inline-block rounded-2xl bg-white px-6 py-3 text-sm font-medium text-black hover:bg-white/90"
          >
            Sign in
          </a>

          <div className="mt-8">
            <a href="/" className="text-sm text-white/60 hover:text-white">
              ← Back home
            </a>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-3xl font-semibold">Affiliate Program</h1>
          <a href="/dashboard" className="text-sm text-white/60 hover:text-white">
            ← Back to dashboard
          </a>
        </div>

        <p className="mt-4 text-white/70 max-w-2xl">
          An affiliate program lets you share a unique link. If someone subscribes using your link,
          you earn a reward.
        </p>

        {/* Reward */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6">
          <div className="text-sm text-white/60">Your reward</div>
          <div className="mt-2 text-2xl font-semibold">$5 per subscriber</div>
          <div className="mt-2 text-xs text-white/50">
            Payout happens after the subscriber passes the refund deadline.
          </div>
        </div>

        {/* Option A section */}
        <div className="mt-10">
          <h2 className="text-xl font-medium">Why it’s worth it</h2>
          <div className="mt-4 text-white/70">
            <p>
              You earn <span className="font-semibold">$5 for every subscriber</span> who signs up
              using your link.
            </p>
            <p className="mt-2">There’s no extra work after sharing.</p>
            <p className="mt-2">
              Payouts are sent once the non-refundable period has passed.
            </p>
          </div>
        </div>

        {/* How to use */}
        <div className="mt-10">
          <h2 className="text-xl font-medium">How to use your link</h2>
          <ol className="mt-4 space-y-2 text-white/70">
            <li>1. Copy your affiliate link below.</li>
            <li>2. Share it anywhere: text message, email, social media, or your website.</li>
            <li>3. When someone subscribes through your link, it is tracked automatically.</li>
          </ol>
        </div>

        {/* Technical info */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm text-white/60">Your affiliate link</div>
              <div className="mt-2 break-all rounded-xl bg-black/40 px-4 py-3 text-sm text-white">
                {data?.link || "-"}
              </div>
            </div>
            <div className="pt-6">
              <CopyButton value={data?.link || ""} />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm text-white/60">Your affiliate code</div>
              <div className="mt-2 break-all rounded-xl bg-black/40 px-4 py-3 text-sm text-white">
                {data?.code || "-"}
              </div>
            </div>
            <div className="pt-6">
              <CopyButton value={data?.code || ""} />
            </div>
          </div>

          {(typeof data?.referrals === "number" || typeof data?.earned === "number") && (
            <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="text-white/60">Paid signups</div>
                <div className="mt-1 text-lg font-medium">{data?.referrals ?? 0}</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="text-white/60">Total earned</div>
                <div className="mt-1 text-lg font-medium">
                  ${typeof data?.earned === "number" ? data.earned.toFixed(2) : "0.00"}
                </div>
              </div>
            </div>
          )}

          {err && <div className="mt-6 text-sm text-red-400">{err}</div>}
        </div>

        {/* Share templates */}
        <div className="mt-10">
          <h2 className="text-xl font-medium">Copy-and-share examples</h2>

          <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="text-sm text-white/70">
                Short message
                <div className="mt-2 whitespace-pre-wrap rounded-xl bg-black/40 px-4 py-3 text-sm text-white">
                  {shortText}
                </div>
              </div>
              <CopyButton value={shortText} />
            </div>

            <div className="mt-6 flex items-start justify-between gap-3">
              <div className="text-sm text-white/70">
                Longer message
                <div className="mt-2 whitespace-pre-wrap rounded-xl bg-black/40 px-4 py-3 text-sm text-white">
                  {shareText}
                </div>
              </div>
              <CopyButton value={shareText} />
            </div>
          </div>
        </div>

        {/* Small clarity note */}
        <div className="mt-10 text-xs text-white/50">
          Tracking is automatic. Rewards are credited after the refund deadline.
        </div>
      </div>
    </main>
  );
}
