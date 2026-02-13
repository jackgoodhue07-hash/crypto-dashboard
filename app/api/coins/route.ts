export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeSignal } from "@/lib/cryptoSignals";

const ONE_HOUR_MS = 1 * 60 * 60 * 1000;
const SNAPSHOT_KEY = "top25_usd_v1";

type CoinGeckoCoin = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  total_volume: number;
  price_change_percentage_24h: number | null;
  sparkline_in_7d?: { price: number[] };
};

function fmtNum(n: number): string {
  if (!Number.isFinite(n)) return "-";
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

function fmtMoney(n: number): string {
  if (!Number.isFinite(n)) return "-";
  if (n >= 1) return n.toLocaleString(undefined, { style: "currency", currency: "USD" });
  return `$${n.toFixed(6)}`;
}

function fmtPct(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return "-";
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(2)}%`;
}

// Normalize a sparkline into an index where first point = 100.
// This makes 25 different coins comparable on one chart.
function normalizeToIndex100(prices: number[]): number[] {
  if (!prices?.length) return [];
  const first = prices[0];
  if (!Number.isFinite(first) || first <= 0) return [];
  return prices.map((p) => (Number.isFinite(p) ? (p / first) * 100 : 100));
}

export async function GET() {
  try {
    const existing = await prisma.marketSnapshot.findUnique({
      where: { key: SNAPSHOT_KEY },
    });

    const now = Date.now();
    const isFresh =
      existing?.fetchedAt &&
      now - new Date(existing.fetchedAt).getTime() < ONE_HOUR_MS;

    if (existing && isFresh) {
      return NextResponse.json({
        source: "cache",
        fetchedAt: existing.fetchedAt,
        coins: JSON.parse(existing.dataJson),
      });
    }

    const url =
      "https://api.coingecko.com/api/v3/coins/markets" +
      "?vs_currency=usd&order=market_cap_desc&per_page=25&page=1" +
      "&sparkline=true&price_change_percentage=24h";

    const res = await fetch(url, {
      headers: { accept: "application/json" },
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json(
        { error: `CoinGecko failed (${res.status})`, details: text.slice(0, 300) },
        { status: 500 }
      );
    }

    const raw = (await res.json()) as CoinGeckoCoin[];

    const coins = raw.map((c) => {
      const prices = c.sparkline_in_7d?.price || [];
      const first = prices.length ? prices[0] : null;
      const last = prices.length ? prices[prices.length - 1] : null;

      const change7d =
        first && last && first > 0 ? ((last - first) / first) * 100 : null;

      const sig = computeSignal({
        change24hPct: c.price_change_percentage_24h,
        change7dPct: change7d,
      });

      const spark7d = prices.slice(0, 2000); // guard, should be ~168
      const spark7dIndex = normalizeToIndex100(spark7d);

      return {
        id: c.id,
        symbol: c.symbol.toUpperCase(),
        name: c.name,
        image: c.image,

        price: c.current_price,
        marketCap: c.market_cap,
        volume24h: c.total_volume,
        change24h: c.price_change_percentage_24h,
        change7d,

        // Existing signal info used on dashboard
        signal: sig.signal,
        signalLabel: sig.label,
        beginnerLine: sig.beginnerLine,

        // Pre-formatted strings used on UI
        priceText: fmtMoney(c.current_price),
        marketCapText: `$${fmtNum(c.market_cap)}`,
        volumeText: `$${fmtNum(c.total_volume)}`,
        change24hText: fmtPct(c.price_change_percentage_24h),
        change7dText: fmtPct(change7d),

        // NEW: used for /graph page
        // spark7d = raw price series (7d)
        // spark7dIndex = normalized index series, first point = 100
        spark7d,
        spark7dIndex,
      };
    });

    const json = JSON.stringify(coins);

    if (existing) {
      await prisma.marketSnapshot.update({
        where: { key: SNAPSHOT_KEY },
        data: { dataJson: json, fetchedAt: new Date() },
      });
    } else {
      await prisma.marketSnapshot.create({
        data: { key: SNAPSHOT_KEY, dataJson: json, fetchedAt: new Date() },
      });
    }

    return NextResponse.json({
      source: "fresh",
      fetchedAt: new Date().toISOString(),
      coins,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Unknown error" },
      { status: 500 }
    );
  }
}
