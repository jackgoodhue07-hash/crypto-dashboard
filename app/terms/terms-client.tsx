"use client";

import { useEffect, useRef, useState } from "react";

const TERMS_TEXT = `Crypto Dashboard – Terms of Use

1. Informational Use Only
Crypto Dashboard provides market data, analytics, indicators, and visual tools for informational and educational purposes only.

The information made available through this platform does not constitute financial advice, investment advice, trading advice, or any other form of professional advice.

Nothing on this platform should be interpreted as a recommendation to buy, sell, hold, or trade any cryptocurrency or digital asset.

2. No Financial Advice
Crypto Dashboard is not a financial advisor, registered investment advisor, broker, dealer, exchange, trading service, signal service, or portfolio management service.

All indicators, labels, classifications, color coding, explanations, and descriptions — including terms such as “good,” “risky,” or “bad” — represent general market interpretations, not personalized guidance.

3. No Guarantees
Cryptocurrency markets are volatile and unpredictable. Crypto Dashboard makes no guarantees regarding accuracy, completeness, timeliness, market performance, future price movement, or profitability.

4. User Responsibility
You are solely responsible for your decisions. You agree to do your own research and understand you can lose all funds. Any action taken based on this platform is at your own risk.

5. Data Sources & Updates
Crypto Dashboard uses third-party sources. Delays, errors, outages, or stale data may occur. Crypto Dashboard is not responsible for issues originating from third-party services.

6. Limitation of Liability
To the fullest extent permitted by law, Crypto Dashboard and its operators are not liable for losses, missed opportunities, inaccurate data, interruptions, or reliance on platform content.

7. Subscription & Payments
Access requires an active subscription billed in advance. Checkout and billing terms are governed by the payment provider and the terms shown at checkout.

8. Affiliate Program Disclosure
Affiliate rewards are subject to eligibility and are paid only after applicable refund and chargeback periods have passed.

9. No Substitute for Professional Advice
This platform does not replace advice from licensed professionals. Consult qualified financial, tax, and legal professionals if needed.

10. Acceptance
By clicking “I Agree”, you confirm you read and accept these Terms of Use. If you do not agree, do not use Crypto Dashboard.
`;

export default function TermsClient() {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const [atBottom, setAtBottom] = useState(false);
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [nextPath, setNextPath] = useState("/subscribe");

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const next = sp.get("next");
    if (next && next.startsWith("/")) setNextPath(next);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const onScroll = () => {
      const bottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
      setAtBottom(bottom);
    };

    el.addEventListener("scroll", onScroll);
    onScroll();
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  async function agree() {
    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/terms/accept", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ agreed: true }),
      });

      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || "Failed to save Terms acceptance");
      }

      window.location.href = nextPath;
    } catch (e: any) {
      setError(e?.message || "Unknown error");
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-black text-white px-6 py-10">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-semibold tracking-tight">Terms of Use</h1>
        <p className="text-sm text-white/60 mt-2">
          Scroll to the bottom to enable acceptance.
        </p>

        <div
          ref={scrollRef}
          className="mt-6 h-[55vh] overflow-y-auto rounded-xl border border-white/10 bg-white/5 p-5"
        >
          <pre className="whitespace-pre-wrap text-sm leading-6 text-white/90">
            {TERMS_TEXT}
          </pre>
        </div>

        <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-5">
          <label className="flex items-start gap-3 select-none">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4"
              disabled={!atBottom}
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
            />
            <span className="text-sm text-white/90">
              I have read and agree to the Terms of Use.
              {!atBottom && (
                <span className="block text-xs text-white/50 mt-1">
                  Scroll to the bottom to enable this checkbox.
                </span>
              )}
            </span>
          </label>

          <button
            className="mt-4 w-full rounded-lg bg-white text-black font-medium py-2 disabled:opacity-50"
            disabled={!atBottom || !checked || saving}
            onClick={agree}
          >
            {saving ? "Saving..." : "I Agree"}
          </button>

          {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
        </div>
      </div>
    </main>
  );
}
