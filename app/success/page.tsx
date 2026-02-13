"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function SuccessPage() {
  const [status, setStatus] = useState<"syncing" | "ok" | "error">("syncing");
  const [msg, setMsg] = useState<string>("");

  useEffect(() => {
    (async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const sessionId = params.get("session_id");

        if (!sessionId) {
          setStatus("error");
          setMsg("Missing Stripe session_id. Please return home and try again.");
          return;
        }

        // Sync subscription to DB
        const res = await fetch("/api/stripe/sync", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });

        if (!res.ok) {
          const text = await res.text();
          throw new Error(text || "Access sync failed.");
        }

        setStatus("ok");
        // Go to dashboard; middleware will force /terms once if needed
        window.location.href = "/dashboard";
      } catch (e: any) {
        setStatus("error");
        setMsg(e?.message || "Server error while syncing access.");
      }
    })();
  }, []);

  return (
    <main className="min-h-screen bg-black text-white px-6 py-10">
      <div className="max-w-xl mx-auto">
        <h1 className="text-3xl font-semibold tracking-tight">Payment successful</h1>

        {status === "syncing" && (
          <p className="mt-4 text-white/70">
            Syncing your access… one moment.
          </p>
        )}

        {status === "error" && (
          <>
            <p className="mt-4 text-red-400">
              We received your payment, but access sync failed.
            </p>
            <p className="mt-2 text-sm text-white/70 whitespace-pre-wrap">{msg}</p>

            <div className="mt-6 flex gap-3">
              <Link
                className="rounded-lg bg-white text-black font-medium px-4 py-2"
                href="/"
              >
                Home
              </Link>
              <Link
                className="rounded-lg border border-white/20 text-white font-medium px-4 py-2"
                href="/dashboard"
              >
                Try dashboard
              </Link>
            </div>
          </>
        )}

        <p className="mt-10 text-xs text-white/50">
          Indicators are informational and can change quickly. Not financial advice.
        </p>
      </div>
    </main>
  );
}
