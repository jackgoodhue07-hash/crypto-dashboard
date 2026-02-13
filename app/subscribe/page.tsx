"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function SubscribePage() {
  const [msg, setMsg] = useState("Opening checkout…");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/stripe/checkout", { method: "POST" });
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(data?.error || "Checkout failed.");
        }

        if (!data?.url) {
          throw new Error("Missing checkout URL.");
        }

        window.location.href = data.url;
      } catch (e: any) {
        setMsg(e?.message || "Checkout failed.");
      }
    })();
  }, []);

  return (
    <main className="min-h-screen bg-black text-white px-6 py-10">
      <div className="max-w-xl mx-auto">
        <h1 className="text-3xl font-semibold tracking-tight">Subscribe</h1>
        <p className="mt-4 text-white/70">{msg}</p>

        <div className="mt-6">
          <Link className="underline text-white/80" href="/">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
