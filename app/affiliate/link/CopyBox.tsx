"use client";

export default function CopyBox({ link }: { link: string }) {
  async function copy() {
    await navigator.clipboard.writeText(link);
    alert("Copied!");
  }

  return (
    <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex-1 rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white/80">
        {link}
      </div>
      <button
        onClick={copy}
        className="rounded-xl bg-white px-5 py-3 text-sm font-medium text-black hover:bg-white/90"
      >
        Copy
      </button>
    </div>
  );
}
