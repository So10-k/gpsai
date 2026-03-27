import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import type { UserDoc, UserRole } from "@/lib/types";
import { isEmailDomainAllowed } from "@/lib/email-domains";
import { verifyPassword } from "@/lib/password";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIpFromRequestLike } from "@/lib/client-ip";

const JWT_MAX_AGE = 60 * 60 * 8; // 8 hours

const DEV_NEXTAUTH_FALLBACK =
  "dev-secret-change-me-min-32-chars-long!!";

/**
 * NextAuth uses this for JWT encryption. An empty NEXTAUTH_SECRET in .env.local
 * (or whitespace-only) makes HKDF throw: "ikm" must be at least one byte in length.
 */
function authSecret(): string {
  const s = process.env.NEXTAUTH_SECRET?.trim();
  if (s) return s;
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "NEXTAUTH_SECRET must be set to a non-empty string in production."
    );
  }
  return DEV_NEXTAUTH_FALLBACK;
}

export const authOptions: NextAuthOptions = {
  secret: authSecret(),
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        const email = credentials?.email?.trim().toLowerCase() ?? "";
        const password = credentials?.password ?? "";
        if (!email || !password) return null;

        const ip = getClientIpFromRequestLike(req ?? {});
        const ipLimit = rateLimit(`login:ip:${ip}`, 40, 15 * 60 * 1000);
        if (!ipLimit.ok) return null;
        const pairLimit = rateLimit(`login:pair:${ip}:${email}`, 12, 15 * 60 * 1000);
        if (!pairLimit.ok) return null;

        if (!isEmailDomainAllowed(email)) return null;

        const db = await getDb();
        const existing = await db
          .collection<UserDoc>(COL.users)
          .findOne({ email });
        if (!existing?.isActive || !existing.passwordHash) return null;

        const ok = await verifyPassword(password, existing.passwordHash);
        if (!ok) return null;

        return {
          id: existing._id.toHexString(),
          email: existing.email,
          name: existing.name,
          role: existing.role,
          schoolId: existing.schoolId.toHexString(),
          districtId: existing.districtId.toHexString(),
          grade: existing.grade,
          mustChangePassword: existing.mustChangePassword === true,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: JWT_MAX_AGE,
  },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === "production"
          ? "__Secure-next-auth.session-token"
          : "next-auth.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "credentials") return false;
      const email = user.email?.toLowerCase() ?? "";
      return isEmailDomainAllowed(email);
    },
    async jwt({ token, user, account, trigger }) {
      if (account?.provider === "credentials" && user?.id) {
        const u = user as typeof user & {
          role: UserRole;
          schoolId: string;
          districtId: string;
          grade?: number;
          mustChangePassword?: boolean;
        };
        token.id = u.id;
        token.role = u.role;
        token.schoolId = u.schoolId;
        token.districtId = u.districtId;
        token.grade = u.grade;
        token.mustChangePassword = u.mustChangePassword === true;
        const db = await getDb();
        await db.collection(COL.users).updateOne(
          { _id: new ObjectId(u.id) },
          { $set: { lastActive: new Date() } }
        );
        return token;
      }
      if (trigger === "update" && token.id) {
        const db = await getDb();
        const u = await db.collection<UserDoc>(COL.users).findOne({
          _id: new ObjectId(token.id as string),
        });
        if (u) {
          token.role = u.role;
          token.schoolId = u.schoolId.toHexString();
          token.districtId = u.districtId.toHexString();
          token.grade = u.grade;
          token.mustChangePassword = u.mustChangePassword === true;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
        session.user.role = (token.role as UserRole) || "teacher";
        session.user.schoolId = token.schoolId || "";
        session.user.districtId = token.districtId || "";
        session.user.grade = token.grade as number | undefined;
        session.user.mustChangePassword = token.mustChangePassword === true;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};
