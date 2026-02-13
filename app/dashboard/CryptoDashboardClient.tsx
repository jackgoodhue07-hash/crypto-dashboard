"use client";

import { useEffect, useMemo, useState } from "react";

type Coin = {
  id: string;
  symbol: string;
  name: string;
  image: string;

  priceText: string;
  marketCapText: string;
  volumeText: string;
  change24hText: string;
  change7dText: string;

  signal: "green" | "yellow" | "red";
  signalReason: string;
  beginner: string;
};

function Dot({ v }: { v: "green" | "yellow" | "red" }) {
  const cls =
    v === "green"
      ? "bg-emerald-400"
      : v === "yellow"
      ? "bg-amber-400"
      : "bg-rose-400";
  return <span className={`inline-block h-2.5 w-2.5 rounded-full ${cls}`} />;
}

export default function CryptoDashboardClient() {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [loading, setLoading] = useState(true);
  const [beginnerMode, setBeginnerMode] = useState(false);
  const [fetchedAt, setFetchedAt] = useState<string>("");

  useEffect(() => {
    const saved = localStorage.getItem("beginnerMode");
    if (saved === "1") setBeginnerMode(true);
  }, []);

  useEffect(() => {
    localStorage.setItem("beginnerMode", beginnerMode ? "1" : "0");
  }, [beginnerMode]);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/coins", { cache: "no-store" });
      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.coins) {
        setCoins([]);
        setFetchedAt("");
        setLoading(false);
        return;
      }

      setCoins(data.coins);
      setFetchedAt(data.fetchedAt || "");
      setLoading(false);
    } catch {
      setCoins([]);
      setFetchedAt("");
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // Optional: light refresh on the client (still uses shared 6h DB snapshot)
    const id = setInterval(load, 5 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  const counts = useMemo(() => {
    let g = 0, y = 0, r = 0;
    for (const c of coins) {
      if (c.signal === "green") g++;
      else if (c.signal === "yellow") y++;
      else r++;
    }
    return { g, y, r };
  }, [coins]);

  return (
    <div className="mt-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm text-white/60">Market snapshot</div>
          <div className="mt-1 text-sm text-white/80">
            Updates for everyone every 6 hours.
            {fetchedAt ? (
              <span className="text-white/50"> Last refresh: {new Date(fetchedAt).toLocaleString()}</span>
            ) : null}
          </div>
          <div className="mt-3 flex items-center gap-4 text-sm text-white/70">
            <span className="flex items-center gap-2"><Dot v="green" /> Strong: {counts.g}</span>
            <span className="flex items-center gap-2"><Dot v="yellow" /> Neutral: {counts.y}</span>
            <span className="flex items-center gap-2"><Dot v="red" /> Risky: {counts.r}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <button
            onClick={() => setBeginnerMode((v) => !v)}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 hover:bg-white/10"
          >
            Beginner Mode: {beginnerMode ? "On" : "Off"}
          </button>

          <button
            onClick={load}
            className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-black hover:bg-white/90"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
        <div className="grid grid-cols-12 gap-0 border-b border-white/10 bg-white/5 px-4 py-3 text-xs text-white/60">
          <div className="col-span-6 sm:col-span-4">Coin</div>
          <div className="col-span-2 hidden sm:block">Signal</div>
          <div className="col-span-3 sm:col-span-2 text-right">Price</div>
          <div className="col-span-3 sm:col-span-2 text-right">24h</div>
          <div className="col-span-3 hidden sm:block text-right">7d</div>
          <div className="col-span-3 hidden sm:block text-right">Mkt cap</div>
          <div className="col-span-3 hidden sm:block text-right">Vol (24h)</div>
        </div>

        {loading ? (
          <div className="px-4 py-10 text-sm text-white/70">Loading top 25...</div>
        ) : coins.length === 0 ? (
          <div className="px-4 py-10 text-sm text-white/70">
            Could not load coin data right now.
          </div>
        ) : (
          coins.map((c, i) => (
            <div
              key={c.id}
              className="border-b border-white/10 px-4 py-4 last:border-b-0 hover:bg-white/[0.04]"
            >
              <div className="grid grid-cols-12 items-center gap-2">
                <div className="col-span-6 sm:col-span-4">
                  <div className="flex items-center gap-3">
                    <div className="text-xs text-white/40 w-6">{i + 1}</div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.image}
                      alt={`${c.name} logo`}
                      className="h-7 w-7 rounded-full"
                      loading="lazy"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-white">
                        {c.name}
                        <span className="ml-2 text-xs text-white/50">{c.symbol}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-white/60 sm:hidden">
                        <Dot v={c.signal} />
                        <span className="truncate">{c.signalReason}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-span-2 hidden sm:block">
                  <div className="flex items-center gap-2 text-sm text-white/80">
                    <Dot v={c.signal} />
                    <span className="capitalize">{c.signal}</span>
                  </div>
                </div>

                <div className="col-span-3 sm:col-span-2 text-right text-sm text-white">
                  {c.priceText}
                </div>

                <div className="col-span-3 sm:col-span-2 text-right text-sm text-white/80">
                  {c.change24hText}
                </div>

                <div className="col-span-3 hidden sm:block text-right text-sm text-white/80">
                  {c.change7dText}
                </div>

                <div className="col-span-3 hidden sm:block text-right text-sm text-white/70">
                  {c.marketCapText}
                </div>

                <div className="col-span-3 hidden sm:block text-right text-sm text-white/70">
                  {c.volumeText}
                </div>
              </div>

              {beginnerMode ? (
                <div className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white/70">
                  <div className="flex items-center gap-2">
                    <Dot v={c.signal} />
                    <span className="font-medium text-white/80">{c.beginner}</span>
                  </div>
                  <div className="mt-1 text-xs text-white/50">
                    This indicator is informational and can change quickly.
                  </div>
                </div>
              ) : null}
            </div>
          ))
        )}
      </div>

      <div className="mt-6 text-xs text-white/50">
        Indicators are informational and can change quickly. Not financial advice.
      </div>
    </div>
  );
}
