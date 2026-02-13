export default function CancelPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-3xl px-6 py-20">
        <div className="text-sm text-white/60">Crypto Dashboard</div>

        <h1 className="mt-6 text-5xl font-semibold tracking-tight">
          Checkout canceled
        </h1>

        <p className="mt-6 text-lg leading-relaxed text-white/70">
          No charge was made. You can try again anytime.
        </p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a
            href="/"
            className="rounded-2xl bg-white px-7 py-3.5 text-sm font-medium text-black hover:bg-white/90"
          >
            Back to home
          </a>
        </div>

        <div className="mt-8 text-xs text-white/50">
          Indicators are informational and can change quickly. Not financial advice.
        </div>
      </div>
    </main>
  );
}
