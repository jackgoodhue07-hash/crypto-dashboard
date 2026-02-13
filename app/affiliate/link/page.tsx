import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import CopyBox from "./CopyBox";

function makeCode() {
  return crypto.randomBytes(6).toString("base64url");
}

export default async function AffiliateLinkPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { affiliateProfile: true },
  });

  if (!user) redirect("/login");

  const ok =
    user.subscriptionStatus === "active" || user.subscriptionStatus === "trialing";
  if (!ok) redirect("/");

  let profile = user.affiliateProfile;

  if (!profile) {
    for (let i = 0; i < 5; i++) {
      const code = makeCode();
      const exists = await prisma.affiliateProfile.findUnique({ where: { code } });
      if (!exists) {
        profile = await prisma.affiliateProfile.create({
          data: { userId: user.id, code },
        });
        break;
      }
    }
    if (!profile) {
      throw new Error("Could not create affiliate code");
    }
  }

  // Use NEXTAUTH_URL / APP_URL when set, otherwise fall back to localhost
  const origin =
    process.env.APP_URL ||
    process.env.NEXTAUTH_URL ||
    "http://localhost:3000";

  const link = `${origin}/r/${profile.code}`;

  const [pending, eligible, paid] = await Promise.all([
    prisma.referral.count({ where: { referrerUserId: user.id, status: "pending" } }),
    prisma.referral.count({ where: { referrerUserId: user.id, status: "eligible" } }),
    prisma.referral.count({ where: { referrerUserId: user.id, status: "paid" } }),
  ]);

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="text-sm text-white/60">Crypto Dashboard</div>

        <h1 className="mt-4 text-4xl font-semibold tracking-tight">
          Your affiliate link
        </h1>

        <p className="mt-4 max-w-2xl text-white/70">
          Share this link. You earn <span className="text-white">$5 per subscriber</span>.
          <span className="block text-xs text-white/50 mt-2">
            Payout happens after the non-refundable point in time has passed.
          </span>
        </p>

        <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6">
          <div className="text-xs text-white/50">Affiliate code</div>
          <div className="mt-1 text-sm text-white/80">{profile.code}</div>

          <div className="mt-5 text-xs text-white/50">Your share link</div>
          <CopyBox link={link} />

          <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="text-xs text-white/50">Pending</div>
              <div className="mt-1 text-xl font-semibold">{pending}</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="text-xs text-white/50">Eligible</div>
              <div className="mt-1 text-xl font-semibold">{eligible}</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="text-xs text-white/50">Paid</div>
              <div className="mt-1 text-xl font-semibold">{paid}</div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <a
            href="/affiliate"
            className="rounded-2xl border border-white/10 bg-white/5 px-6 py-3 text-sm text-white/80 hover:bg-white/10"
          >
            Back
          </a>

          <a
            href="/dashboard"
            className="rounded-2xl border border-white/10 bg-white/5 px-6 py-3 text-sm text-white/80 hover:bg-white/10"
          >
            Dashboard
          </a>
        </div>

        <div className="mt-8 text-xs text-white/50">
          Referrals apply to new subscribers only. Self referrals and abuse are not allowed.
        </div>
      </div>
    </main>
  );
}
