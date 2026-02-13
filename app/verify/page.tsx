export default function VerifyPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <div className="text-sm text-white/60">Crypto Dashboard</div>

        <h1 className="mt-6 text-3xl font-semibold tracking-tight">
          Check your email
        </h1>

        <p className="mt-4 text-white/70">
          We sent you a secure sign-in link.  
          Click it to finish signing in.
        </p>

        <div className="mt-8 text-xs text-white/50">
          You can close this tab after clicking the link.
        </div>
      </div>
    </main>
  );
}
