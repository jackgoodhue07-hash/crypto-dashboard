export const runtime = "nodejs";

import Stripe from "stripe";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);

function addDays(d: Date, days: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    }

    const bodyText = await req.text();
    let body: any = null;
    try {
      body = bodyText ? JSON.parse(bodyText) : null;
    } catch {
      body = null;
    }

    const checkoutSessionId = body?.session_id as string | undefined;
    if (!checkoutSessionId) {
      return NextResponse.json({ error: "Missing session_id" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const cs = await stripe.checkout.sessions.retrieve(checkoutSessionId, {
      expand: ["subscription"],
    });

    if (cs.client_reference_id !== user.id) {
      return NextResponse.json(
        { error: "Checkout user mismatch" },
        { status: 403 }
      );
    }

    const subscription = cs.subscription as Stripe.Subscription | null;
    if (!subscription) {
      return NextResponse.json(
        { error: "No subscription found on checkout session" },
        { status: 400 }
      );
    }

    // Defensive conversion for current_period_end (seconds)
    const cpeRaw: any = (subscription as any).current_period_end;

    let cpeDate: Date | null = null;
    const cpeSeconds =
      typeof cpeRaw === "number"
        ? cpeRaw
        : typeof cpeRaw === "string"
        ? Number(cpeRaw)
        : NaN;

    if (Number.isFinite(cpeSeconds) && cpeSeconds > 0) {
      const d = new Date(cpeSeconds * 1000);
      if (!Number.isNaN(d.getTime())) cpeDate = d;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        stripeSubscriptionId: subscription.id,
        subscriptionStatus: subscription.status,
        subscriptionCurrentPeriodEnd: cpeDate,
      },
    });

    // If referral code exists, attach referral record (only once)
    const referralCode =
      (subscription.metadata?.referralCode || cs.metadata?.referralCode || "").trim();

    // Only count if subscription is active/trialing
    const isPaidLike = subscription.status === "active" || subscription.status === "trialing";

    if (referralCode && isPaidLike) {
      const profile = await prisma.affiliateProfile.findUnique({
        where: { code: referralCode },
      });

      // Must be valid affiliate, and cannot refer yourself
      if (profile && profile.userId !== user.id) {
        // One referral per referred user
        const existingReferral = await prisma.referral.findUnique({
          where: { referredUserId: user.id },
        });

        if (!existingReferral) {
          // Hold period before eligible payout (configurable later)
          const holdDays = Number(process.env.REFERRAL_HOLD_DAYS || "7");
          const holdUntil = addDays(new Date(), Number.isFinite(holdDays) ? holdDays : 7);

          await prisma.referral.create({
            data: {
              referrerUserId: profile.userId,
              referredUserId: user.id,
              status: "pending",
              holdUntil,
              checkoutSessionId,
              subscriptionId: subscription.id,
            },
          });
        }
      }
    }

    return NextResponse.json({ ok: true, status: subscription.status });
  } catch (err: any) {
    return NextResponse.json(
      {
        error: err?.message || "Sync error",
        stack: process.env.NODE_ENV !== "production" ? err?.stack : undefined,
      },
      { status: 500 }
    );
  }
}
