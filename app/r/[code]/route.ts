export const runtime = "nodejs";

import { NextResponse } from "next/server";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ code: string }> }
) {
  const { code } = await ctx.params;

  const res = NextResponse.redirect(new URL("/", "http://localhost:3000"));

  // Store referral code for 30 days
  res.cookies.set("ref", code, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return res;
}
