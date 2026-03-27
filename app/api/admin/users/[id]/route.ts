import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { ObjectId } from "mongodb";
import type { UserDoc } from "@/lib/types";
import { getJsonBody } from "@/lib/api-helpers";
import { hashPassword } from "@/lib/password";
import { writeAuditLog } from "@/lib/audit";
import { getClientIpFromHeaders } from "@/lib/client-ip";

type PatchBody = {
  isActive?: boolean;
  password?: string;
};

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const actorRole = session.user.role;
  if (actorRole !== "district_admin" && actorRole !== "school_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  let targetId: ObjectId;
  try {
    targetId = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "invalid id" }, { status: 400 });
  }

  const body = (await getJsonBody<PatchBody>(req)) ?? {};
  const hasActive = typeof body.isActive === "boolean";
  const password = body.password?.trim();
  const hasPassword = Boolean(password && password.length > 0);

  if (!hasActive && !hasPassword) {
    return NextResponse.json(
      { error: "provide isActive and/or password" },
      { status: 400 }
    );
  }
  if (hasPassword && password!.length < 6) {
    return NextResponse.json(
      { error: "password must be at least 6 characters" },
      { status: 400 }
    );
  }

  const db = await getDb();
  const target = await db.collection<UserDoc>(COL.users).findOne({
    _id: targetId,
  });
  if (!target) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const sessionDistrictId = new ObjectId(session.user.districtId);
  const sessionSchoolId = new ObjectId(session.user.schoolId);
  const actorId = new ObjectId(session.user.id);

  if (!target.districtId.equals(sessionDistrictId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (actorRole === "school_admin") {
    if (!target.schoolId.equals(sessionSchoolId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (target.role === "district_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  if (hasActive && body.isActive === false && targetId.equals(actorId)) {
    return NextResponse.json(
      { error: "you cannot deactivate your own account" },
      { status: 400 }
    );
  }

  const $set: Record<string, unknown> = {};
  if (hasActive) $set.isActive = body.isActive;
  if (hasPassword) {
    $set.passwordHash = await hashPassword(password!);
    $set.mustChangePassword = true;
  }

  await db.collection(COL.users).updateOne({ _id: targetId }, { $set });

  const hdrs = req.headers;
  const ip = getClientIpFromHeaders(hdrs);
  await writeAuditLog({
    action: "PATCH user (admin)",
    performedBy: actorId,
    targetUserId: targetId,
    resourceType: "user",
    resourceId: targetId,
    ipAddress: ip !== "unknown" ? ip : undefined,
    userAgent: hdrs.get("user-agent") || undefined,
    details: {
      isActive: hasActive ? body.isActive : undefined,
      passwordReset: hasPassword,
    },
  });

  return NextResponse.json({ ok: true });
}
