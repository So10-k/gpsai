import { NextResponse } from "next/server";
import { SignJWT } from "jose";
import { getSession } from "@/lib/auth/session";
import { env } from "@/lib/env";
import { isTeacherLike } from "@/lib/auth/rbac";

export async function GET() {
  const session = await getSession();
  if (!session?.user?.id || !isTeacherLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const secret = new TextEncoder().encode(
    env.SOCKET_SECRET || "dev-socket-secret-change-me"
  );
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.user.id)
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secret);
  return NextResponse.json({ token });
}
