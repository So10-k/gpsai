import { NextResponse } from "next/server";
import type { Session } from "next-auth";
import { getSession } from "@/lib/auth/session";
import type { UserRole } from "@/lib/types";
import { rateLimit } from "@/lib/rate-limit";
import { hasRole } from "@/lib/auth/rbac";

export async function getJsonBody<T = unknown>(req: Request): Promise<T> {
  return req.json() as Promise<T>;
}

export async function requireUser() {
  const session = await getSession();
  if (!session?.user?.id) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  const pw = rejectIfMustChangePassword(session);
  if (pw) return { error: pw };
  return { session };
}

/**
 * Block API use until the user completes a forced password change.
 * Also applied inside `requireUser()`.
 */
export function rejectIfMustChangePassword(
  session: Session | null
): NextResponse | null {
  if (session?.user?.mustChangePassword) {
    return NextResponse.json(
      {
        error: "Password change required",
        code: "MUST_CHANGE_PASSWORD",
      },
      { status: 403 }
    );
  }
  return null;
}

export function withRateLimit(
  session: { user: { id: string; role: UserRole } },
  keySuffix: string
): NextResponse | null {
  const limit = session.user.role === "student" ? 20 : 60;
  const r = rateLimit(
    `${keySuffix}:${session.user.id}`,
    limit,
    60_000
  );
  if (!r.ok) {
    return NextResponse.json(
      { error: "Too many requests", retryAfter: r.retryAfter },
      { status: 429, headers: { "Retry-After": String(r.retryAfter) } }
    );
  }
  return null;
}

export function requireMinRole(role: UserRole, sessionRole: UserRole): boolean {
  return hasRole(sessionRole, role);
}
