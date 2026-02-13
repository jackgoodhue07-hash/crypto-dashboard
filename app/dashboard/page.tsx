export const runtime = "nodejs";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import DashboardClient from "./dashboard-client";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email || null;

  if (!email) redirect("/");

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.subscriptionStatus !== "active") redirect("/");

  return <DashboardClient />;
}
