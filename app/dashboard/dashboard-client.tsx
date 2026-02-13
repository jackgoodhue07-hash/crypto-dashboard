"use client";

import { useEffect, useState } from "react";

type Coin = {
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

type ApiCoins = {
  fetchedAt?: string;
  coins: Coin[];
};

export default function DashboardClient() {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [beginnerMode, setBeginnerMode] = useState(false);

  async function load() {
    try {
      setLoading(true);
      const res = await fetch("/api/coins", { cache: "no-store" });
      const json = (await res.json()) as ApiCoins;

      if (!res.ok || !Array.isArray(json.coins)) {
        throw new Error();
      }

      setCoins(json.coins);
      setFetchedAt(String(json.fetchedAt || ""));
      setError("");
    } catch {
      setError("Could not load coins. Please refresh.");
      setCoins([]);
    } finally {
      setLoading(false);
    }
  }

  // Hourly refresh
  useEffect(() => {
    load();
    const id = window.setInterval(load, 60 * 60 * 1000);
    return () => window.clearInterval(id);
  }, []);

  function signalWord(sig: Coin["signal"]) {
    return sig === "green" ? "Good" : sig === "yellow" ? "Risky" : "Bad";
  }

  function signalColor(sig: Coin["signal"]) {
    return sig === "green"
      ? "text-green-500"
      : sig === "yellow"
      ? "text-yellow-400"
      : "text-red-500";
  }

  function dotColor(sig: Coin["signal"]) {
    return sig === "green"
      ? "bg-green-500"
      : sig === "yellow"
      ? "bg-yellow-400"
      : "bg-red-500";
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <h1 className="text-3xl font-semibold">Crypto Dashboard</h1>
        <div className="mt-2 text-sm text-white/60">
          Top 25 by market cap • Refreshes every hour
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            onClick={() => setBeginnerMode((v) => !v)}
            className="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm text-white/80 hover:bg-white/10"
          >
            Beginner Mode: {beginnerMode ? "ON" : "OFF"}
          </button>

          <a
            href="/affiliate"
            className="rounded-2xl bg-white px-5 py-3 text-sm font-medium text-black hover:bg-white/90"
          >
            Want to make money? Become an affiliate.
          </a>

          {fetchedAt && (
            <div className="text-xs text-white/50">
              Last update: {fetchedAt}
            </div>
          )}
        </div>

        <div className="mt-6">
          {loading && <div className="text-white/60">Loading…</div>}
          {error && <div className="text-red-400">{error}</div>}

          {!loading && !error && (
            <div className="grid gap-3">
              {coins.map((c, idx) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-6 text-sm text-white/60 font-semibold">
                        {idx + 1}
                      </div>

                      <img
                        src={c.image}
                        alt={c.name}
                        className="h-8 w-8 rounded-full"
                      />

                      <div>
                        <div className="font-medium">{c.name}</div>
                        <div className="text-xs text-white/50 uppercase">
                          {c.symbol}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-sm">{c.priceText}</div>
                      <div className="text-sm text-white/60">
                        {c.change24hText}
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${dotColor(
                            c.signal
                          )}`}
                        />
                        {beginnerMode && (
                          <span
                            className={`text-sm font-semibold ${signalColor(
                              c.signal
                            )}`}
                          >
                            {signalWord(c.signal)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3 text-sm text-white/70">
                    <div>
                      <div className="text-xs text-white/50">Market cap</div>
                      <div>{c.marketCapText}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white/50">24h volume</div>
                      <div>{c.volumeText}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white/50">24h change</div>
                      <div>{c.change24hText}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white/50">7d change</div>
                      <div>{c.change7dText}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 text-xs text-white/50">
          Indicators are informational and can change quickly. Not financial
          advice.
        </div>
      </div>
    </main>
  );
}
