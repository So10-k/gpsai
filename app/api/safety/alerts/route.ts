import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getSession } from "@/lib/auth/session";
import { isTeacherLike, isAdminLike } from "@/lib/auth/rbac";
import { ObjectId } from "mongodb";

const ALERT_STATUSES = new Set([
  "unreviewed",
  "in-progress",
  "resolved",
  "escalated",
]);

export async function GET() {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isTeacherLike(session.user.role) && !isAdminLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const db = await getDb();
  const q =
    session.user.role === "teacher"
      ? {
          schoolId: new ObjectId(session.user.schoolId),
          status: { $in: ["unreviewed", "in-progress", "escalated"] },
        }
      : { schoolId: new ObjectId(session.user.schoolId) };
  const alerts = await db
    .collection(COL.safetyAlerts)
    .find(q)
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();
  return NextResponse.json({ alerts });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session?.user?.id || !isTeacherLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = (await req.json()) as {
    id?: string;
    status?: string;
    notes?: string;
  };
  if (!body.id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }
  let oid: ObjectId;
  try {
    oid = new ObjectId(body.id);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const schoolId = new ObjectId(session.user.schoolId);
  const db = await getDb();
  const existing = await db.collection(COL.safetyAlerts).findOne({
    _id: oid,
    schoolId,
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const nextStatus = body.status || "in-progress";
  if (!ALERT_STATUSES.has(nextStatus)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const $set: Record<string, unknown> = {
    status: nextStatus,
    assignedTo: new ObjectId(session.user.id),
  };
  if (body.notes !== undefined) {
    $set.notes = body.notes;
  }
  if (nextStatus === "resolved") {
    $set.resolvedAt = new Date();
  } else {
    $set.resolvedAt = null;
  }

  await db.collection(COL.safetyAlerts).updateOne(
    { _id: oid, schoolId },
    { $set } as never
  );
  return NextResponse.json({ ok: true });
}
