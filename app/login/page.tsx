"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    const trimmed = email.trim();
    if (!trimmed) return;

    setLoading(true);
    setStatusMsg("");

    // Do NOT type your Gmail password here.
    // This field is EMAIL ONLY.
    const res = await signIn("email", {
      email: trimmed,
      callbackUrl: "/",
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setStatusMsg(`Error: ${res.error}`);
      return;
    }

    // NextAuth will send the email and we manually move them to /verify
    window.location.href = "/verify";
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-md px-6 py-24">
        <div className="text-sm text-white/60">Crypto Dashboard</div>

        <h1 className="mt-6 text-4xl font-semibold tracking-tight">Sign in</h1>

        <p className="mt-4 text-white/70">
          Enter your <span className="text-white">email address</span> (not your
          password) and we’ll send you a sign-in link.
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-4">
          <input
            type="email"
            required
            placeholder="you@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl bg-white/10 px-4 py-3 text-white placeholder-white/40 outline-none"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-white py-3 font-medium text-black hover:bg-white/90 disabled:opacity-60"
          >
            {loading ? "Sending..." : "Email me a sign-in link"}
          </button>
        </form>

        {statusMsg ? (
          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white/80">
            {statusMsg}
          </div>
        ) : null}

        <div className="mt-6 text-xs text-white/50">
          We never store passwords.
        </div>
      </div>
    </main>
  );
}
