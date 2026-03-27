import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { isTeacherLike, isAdminLike } from "@/lib/auth/rbac";
import type { UserDoc } from "@/lib/types";
import { writeAuditLog } from "@/lib/audit";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isTeacherLike(session.user.role) && !isAdminLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  let sid: ObjectId;
  try {
    sid = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const db = await getDb();
  const user = await db.collection<UserDoc>(COL.users).findOne({ _id: sid });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!user.schoolId.equals(new ObjectId(session.user.schoolId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await writeAuditLog({
    action: "GET student profile",
    performedBy: new ObjectId(session.user.id),
    targetUserId: sid,
    resourceType: "user",
    resourceId: sid,
    ipAddress: req.headers.get("x-forwarded-for") || undefined,
    userAgent: req.headers.get("user-agent") || undefined,
  });
  return NextResponse.json({
    student: {
      id: user._id.toHexString(),
      name: user.name,
      email: user.email,
      grade: user.grade,
      role: user.role,
      coppaConsent: user.coppaConsent,
    },
  });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user?.id || !isAdminLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  let sid: ObjectId;
  try {
    sid = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const body = (await req.json()) as { grade?: number; coppaConsent?: { obtained: boolean } };
  const db = await getDb();
  await db.collection(COL.users).updateOne(
    { _id: sid },
    { $set: { ...body, lastActive: new Date() } } as never
  );
  return NextResponse.json({ ok: true });
}
