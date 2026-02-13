export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

function makeCode(len = 8) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

async function createUniqueCode(): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const code = makeCode(8);
    const exists = await prisma.affiliateProfile.findUnique({ where: { code } });
    if (!exists) return code;
  }
  return `${makeCode(6)}${Date.now().toString().slice(-4)}`;
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    // Email sign-in always gives us an email when signed in
    const email = session?.user?.email || null;

    if (!email) {
      return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let profile = await prisma.affiliateProfile.findUnique({
      where: { userId: user.id },
    });

    if (!profile) {
      const code = await createUniqueCode();
      profile = await prisma.affiliateProfile.create({
        data: { userId: user.id, code },
      });
    }

    const url = new URL(req.url);
    const origin = `${url.protocol}//${url.host}`;
    const link = `${origin}/?ref=${encodeURIComponent(profile.code)}`;

    return NextResponse.json({ code: profile.code, link });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Unknown error" },
      { status: 500 }
    );
  }
}
