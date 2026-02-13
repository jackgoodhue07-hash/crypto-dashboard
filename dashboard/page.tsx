type Stat = {
  label: string;
  value: string;
  sub?: string;
};

type CoinRow = {
  rank: number;
  name: string;
  symbol: string;
  price: string;
  change24h: string;
  marketCap: string;
  volume: string;
  signal: "green" | "yellow" | "red";
};

const stats: Stat[] = [
  { label: "Top Coins", value: "25", sub: "Market cap leaders" },
  { label: "Data Refresh", value: "Live", sub: "Auto updates soon" },
  { label: "Mode", value: "Simple", sub: "Beginner Mode optional" },
];

const sampleCoins: CoinRow[] = [
  { rank: 1, name: "Bitcoin", symbol: "BTC", price: "$00,000.00", change24h: "+0.00%", marketCap: "$0.00T", volume: "$0.00B", signal: "green" },
  { rank: 2, name: "Ethereum", symbol: "ETH", price: "$0,000.00", change24h: "+0.00%", marketCap: "$0.00T", volume: "$0.00B", signal: "yellow" },
  { rank: 3, name: "Solana", symbol: "SOL", price: "$000.00", change24h: "-0.00%", marketCap: "$0.00B", volume: "$0.00B", signal: "red" },
];

function SignalDot({ signal }: { signal: "green" | "yellow" | "red" }) {
  const cls =
    signal === "green"
      ? "bg-emerald-400"
      : signal === "yellow"
      ? "bg-amber-300"
      : "bg-rose-400";

  return (
    <span className="inline-flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-full ${cls}`} />
      <span className="text-sm text-white/80 capitalize">{signal}</span>
    </span>
  );
}

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        {/* Top bar */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
            <p className="mt-2 text-sm text-white/60">
              Market indicators only. Not financial advice.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <span className="text-sm text-white/70">Beginner Mode</span>
              <span className="text-xs rounded-lg border border-white/10 bg-white/10 px-2 py-1 text-white/70">
                coming soon
              </span>
            </div>

            <a
              href="/"
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 hover:bg-white/10"
            >
              Home
            </a>
          </div>
        </div>

        {/* Stat cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-white/10 bg-white/5 p-5"
            >
              <div className="text-sm text-white/60">{s.label}</div>
              <div className="mt-2 text-2xl font-semibold tracking-tight">
                {s.value}
              </div>
              {s.sub ? (
                <div className="mt-1 text-sm text-white/50">{s.sub}</div>
              ) : null}
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
            <div>
              <div className="text-sm font-medium">Top 25 Cryptocurrencies</div>
              <div className="mt-1 text-xs text-white/50">
                Logos + live data will be added next.
              </div>
            </div>

            <div className="text-xs text-white/50">Last updated: now</div>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead className="text-left text-xs text-white/50">
                <tr className="border-b border-white/10">
                  <th className="px-5 py-3 font-medium">#</th>
                  <th className="px-5 py-3 font-medium">Coin</th>
                  <th className="px-5 py-3 font-medium">Price</th>
                  <th className="px-5 py-3 font-medium">24h</th>
                  <th className="px-5 py-3 font-medium">Market Cap</th>
                  <th className="px-5 py-3 font-medium">Volume</th>
                  <th className="px-5 py-3 font-medium">Signal</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {sampleCoins.map((c) => (
                  <tr
                    key={c.rank}
                    className="border-b border-white/10 last:border-b-0"
                  >
                    <td className="px-5 py-4 text-white/70">{c.rank}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl border border-white/10 bg-white/10" />
                        <div>
                          <div className="font-medium">{c.name}</div>
                          <div className="text-xs text-white/50">{c.symbol}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">{c.price}</td>
                    <td className="px-5 py-4 text-white/80">{c.change24h}</td>
                    <td className="px-5 py-4 text-white/80">{c.marketCap}</td>
                    <td className="px-5 py-4 text-white/80">{c.volume}</td>
                    <td className="px-5 py-4">
                      <SignalDot signal={c.signal} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 text-xs text-white/50">
          Indicators are informational and can change quickly.
        </div>
      </div>
    </main>
  );
}
