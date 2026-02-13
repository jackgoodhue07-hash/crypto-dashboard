import EmailProvider from "next-auth/providers/email";
import { PrismaAdapter } from "@auth/prisma-adapter";
import type { NextAuthOptions } from "next-auth";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),

  // ✅ REQUIRED so middleware can read the session via getToken()
  session: { strategy: "jwt" },

  providers: [
    EmailProvider({
      server: {
        host: process.env.EMAIL_SERVER_HOST,
        port: Number(process.env.EMAIL_SERVER_PORT || 587),
        secure: false,
        auth: {
          user: process.env.EMAIL_SERVER_USER,
          pass: process.env.EMAIL_SERVER_PASSWORD,
        },
        // ✅ Fix for your self-signed certificate chain issue
        tls: {
          rejectUnauthorized: false,
        },
      },
      from: process.env.EMAIL_FROM,
    }),
  ],

  pages: {
    signIn: "/login",
    verifyRequest: "/verify",
  },

  callbacks: {
    async jwt({ token }) {
      if (!token?.email) return token;

      const user = await prisma.user.findUnique({
        where: { email: String(token.email) },
        select: {
          subscriptionStatus: true,
          termsAcceptedAt: true,
        },
      });

      (token as any).subscriptionStatus = user?.subscriptionStatus ?? null;
      (token as any).termsAcceptedAt = user?.termsAcceptedAt
        ? user.termsAcceptedAt.toISOString()
        : null;

      return token;
    },

    async session({ session, token }) {
      (session as any).subscriptionStatus = (token as any).subscriptionStatus ?? null;
      (session as any).termsAcceptedAt = (token as any).termsAcceptedAt ?? null;
      return session;
    },
  },
};
