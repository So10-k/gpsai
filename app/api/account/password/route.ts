import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { ObjectId } from "mongodb";
import type { UserDoc } from "@/lib/types";
import { getJsonBody } from "@/lib/api-helpers";
import { verifyPassword, hashPassword } from "@/lib/password";
import { writeAuditLog } from "@/lib/audit";
import { getClientIpFromHeaders } from "@/lib/client-ip";
import { rateLimit } from "@/lib/rate-limit";

const MIN_NEW_LEN = 8;

type Body = {
  currentPassword?: string;
  newPassword?: string;
};

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIpFromHeaders(req.headers);
  const rl = rateLimit(`account-password:${session.user.id}:${ip}`, 10, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many attempts", retryAfter: rl.retryAfter },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfter) },
      }
    );
  }

  const body = (await getJsonBody<Body>(req)) ?? {};
  const currentPassword = body.currentPassword ?? "";
  const newPassword = body.newPassword ?? "";

  if (!currentPassword || !newPassword) {
    return NextResponse.json(
      { error: "currentPassword and newPassword are required" },
      { status: 400 }
    );
  }
  if (newPassword.length < MIN_NEW_LEN) {
    return NextResponse.json(
      { error: `new password must be at least ${MIN_NEW_LEN} characters` },
      { status: 400 }
    );
  }
  if (newPassword === currentPassword) {
    return NextResponse.json(
      { error: "new password must differ from current password" },
      { status: 400 }
    );
  }

  const db = await getDb();
  const uid = new ObjectId(session.user.id);
  const user = await db.collection<UserDoc>(COL.users).findOne({ _id: uid });
  if (!user?.passwordHash) {
    return NextResponse.json({ error: "password sign-in not enabled" }, { status: 400 });
  }

  const ok = await verifyPassword(currentPassword, user.passwordHash);
  if (!ok) {
    return NextResponse.json({ error: "current password is incorrect" }, { status: 400 });
  }

  await db.collection(COL.users).updateOne(
    { _id: uid },
    {
      $set: {
        passwordHash: await hashPassword(newPassword),
        mustChangePassword: false,
      },
    }
  );

  const clientIp = getClientIpFromHeaders(req.headers);
  await writeAuditLog({
    action: "CHANGE own password",
    performedBy: uid,
    targetUserId: uid,
    resourceType: "user",
    resourceId: uid,
    ipAddress: clientIp !== "unknown" ? clientIp : undefined,
    userAgent: req.headers.get("user-agent") || undefined,
  });

  return NextResponse.json({ ok: true });
}
