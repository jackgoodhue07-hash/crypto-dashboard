"use client";

import { useEffect, useState } from "react";
import { signIn, useSession } from "next-auth/react";

type PreviewCoin = {
  id: string;
  name: string;
  symbol: string;
  image: string;

  priceText: string;
  marketCapText: string;
  volumeText: string;
  change24hText: string;
  change7dText: string;

  signal: "green" | "yellow" | "red";
};

export default function LandingClient() {
  const { status } = useSession();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [preview, setPreview] = useState<PreviewCoin | null>(null);
  const [previewFetchedAt, setPreviewFetchedAt] = useState("");

  async function startCheckout() {
    try {
      setErr("");
      setLoading(true);

      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.url) {
        setErr("Checkout failed. Please refresh and try again.");
        setLoading(false);
        return;
      }

      window.location.href = data.url as string;
    } catch {
      setErr("Checkout failed. Please refresh and try again.");
      setLoading(false);
    }
  }

  async function handleGetAccessClick() {
    try {
      setErr("");

      // If not signed in, send them to email sign-in first,
      // then auto-start checkout when they return signed in.
      if (status !== "authenticated") {
        try {
          localStorage.setItem("AUTO_START_CHECKOUT", "1");
        } catch {}
        await signIn(undefined, { callbackUrl: "/" });
        return;
      }

      // Already signed in → go straight to checkout
      await startCheckout();
    } catch {
      setErr("Please try again.");
    }
  }

  async function loadPreview() {
    try {
      const res = await fetch("/api/coins", { cache: "no-store" });
      const data = await res.json().catch(() => null);

      if (!res.ok || !Array.isArray(data?.coins)) return;

      const coin = data.coins[24];
      if (!coin) return;

      setPreview(coin);
      setPreviewFetchedAt(String(data.fetchedAt || ""));
    } catch {}
  }

  // When the user returns signed in (after email link), auto-start checkout once.
  useEffect(() => {
    if (status !== "authenticated") return;

    let shouldAuto = false;
    try {
      shouldAuto = localStorage.getItem("AUTO_START_CHECKOUT") === "1";
    } catch {}

    if (!shouldAuto) return;

    try {
      localStorage.removeItem("AUTO_START_CHECKOUT");
    } catch {}

    // Start checkout automatically
    startCheckout();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  // Preview load + hourly refresh
  useEffect(() => {
    loadPreview();

    const id = setInterval(() => {
      loadPreview();
    }, 60 * 60 * 1000);

    return () => clearInterval(id);
  }, []);

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        {/* Badges */}
        <div className="flex gap-2 text-sm text-white/70">
          <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1">
            Top 25 by market cap
          </span>
          <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1">
            Refreshes every hour
          </span>
        </div>

        {/* Hero */}
        <div className="mt-12 max-w-3xl">
          <h1 className="text-5xl font-semibold leading-tight">
            Crypto Dashboard
          </h1>

          <p className="mt-5 text-base text-white/70">
            See the top 25 cryptocurrencies with live price data, market
            context, and a simple color indicator that helps beginners
            understand what looks strong, neutral, or risky. A premium analytics
            dashboard that explains market strength, momentum, and risk in plain
            language — without charts overload, influencer bias, or false
            certainty.
          </p>

          <div className="mt-8">
            <button
              onClick={handleGetAccessClick}
              disabled={loading}
              className="rounded-2xl bg-white px-7 py-4 text-sm font-medium text-black hover:bg-white/90 disabled:opacity-60"
            >
              {loading
                ? "Opening checkout…"
                : "Get access for $19.99 per month"}
            </button>

            {err && <div className="mt-4 text-sm text-red-400">{err}</div>}

            <div className="mt-4 text-xs text-white/50">
              Indicators are informational and can change quickly. Not financial
              advice.
            </div>
          </div>
        </div>

        {/* Live Preview */}
        <div className="mt-12">
          <div className="text-sm font-medium text-white/90">
            Example from the 25th best coin today
          </div>
          <div className="mt-1 text-xs text-white/50">
            This is a real example pulled from the live Top 25 list.
          </div>

          <div className="mt-4 max-w-md">
            {preview ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="flex items-center gap-3">
                  <img
                    src={preview.image}
                    alt={preview.name}
                    className="h-8 w-8 rounded-full"
                  />
                  <div className="flex-1">
                    <div className="font-medium">{preview.name}</div>
                    <div className="text-xs uppercase text-white/50">
                      {preview.symbol}
                    </div>
                  </div>

                  <div
                    className={`h-3 w-3 rounded-full ${
                      preview.signal === "green"
                        ? "bg-green-500"
                        : preview.signal === "yellow"
                        ? "bg-yellow-400"
                        : "bg-red-500"
                    }`}
                  />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-white/50">Price</div>
                    <div>{preview.priceText}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white/50">Market cap</div>
                    <div>{preview.marketCapText}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white/50">24h volume</div>
                    <div>{preview.volumeText}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white/50">Change</div>
                    <div>
                      {preview.change24hText} | {preview.change7dText}
                    </div>
                  </div>
                </div>

                <div
                  className={`mt-4 text-sm font-semibold ${
                    preview.signal === "green"
                      ? "text-green-500"
                      : preview.signal === "yellow"
                        ? "text-yellow-400"
                        : "text-red-500"
                  }`}
                >
                  {preview.signal === "green"
                    ? "GOOD"
                    : preview.signal === "yellow"
                      ? "RISKY"
                      : "BAD"}
                </div>

                {previewFetchedAt && (
                  <div className="mt-4 text-xs text-white/40">
                    Last update: {previewFetchedAt}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-white/60">
                Loading preview…
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
