export const runtime = "nodejs";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import LandingClient from "./landing-client";

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email || null;

  if (email) {
    const user = await prisma.user.findUnique({ where: { email } });

    const isActive = user?.subscriptionStatus === "active";
    if (isActive) {
      redirect("/dashboard");
    }
  }

  return <LandingClient />;
}
