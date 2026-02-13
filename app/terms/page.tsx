import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import TermsClient from "./terms-client";

export default async function TermsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/login?callbackUrl=/terms");

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { termsAcceptedAt: true, subscriptionStatus: true },
  });

  // If already accepted, never show again
  if (user?.termsAcceptedAt) {
    if (user.subscriptionStatus === "active") redirect("/dashboard");
    redirect("/");
  }

  return <TermsClient />;
}
