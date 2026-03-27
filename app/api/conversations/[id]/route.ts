import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getSession } from "@/lib/auth/session";
import { isTeacherLike, isAdminLike } from "@/lib/auth/rbac";
import type { ConversationDoc, SpaceDoc } from "@/lib/types";
import { writeAuditLog } from "@/lib/audit";
import { getJsonBody } from "@/lib/api-helpers";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let cid: ObjectId;
  try {
    cid = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const db = await getDb();
  const conv = await db
    .collection<ConversationDoc>(COL.conversations)
    .findOne({ _id: cid });
  if (!conv) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const space = await db.collection<SpaceDoc>(COL.spaces).findOne({
    _id: conv.spaceId,
  });
  if (!space) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const uid = new ObjectId(session.user.id);
  const isOwnerTeacher = space.createdBy.equals(uid);
  const isStudent = conv.studentId.equals(uid);
  const adminOk =
    isAdminLike(session.user.role) &&
    space.schoolId.equals(new ObjectId(session.user.schoolId));

  if (!isStudent && !isOwnerTeacher && !adminOk && session.user.role !== "district_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (isTeacherLike(session.user.role) || isAdminLike(session.user.role)) {
    const ip = req.headers.get("x-forwarded-for") || undefined;
    await writeAuditLog({
      action: "GET /api/conversations/[id]",
      performedBy: uid,
      targetUserId: conv.studentId,
      resourceType: "conversation",
      resourceId: cid,
      ipAddress: ip,
      userAgent: req.headers.get("user-agent") || undefined,
    });
  }

  return NextResponse.json({
    conversation: {
      ...conv,
      _id: conv._id.toHexString(),
      spaceId: conv.spaceId.toHexString(),
      studentId: conv.studentId.toHexString(),
      teacherId: conv.teacherId.toHexString(),
      schoolId: conv.schoolId.toHexString(),
    },
  });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user?.id || !isTeacherLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  let cid: ObjectId;
  try {
    cid = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const body = await getJsonBody<{ safetyNote?: string }>(req);
  const db = await getDb();
  await db.collection(COL.conversations).updateOne(
    { _id: cid },
    {
      $push: {
        safetyFlags: {
          type: "note",
          severity: "low",
          message: body.safetyNote || "",
          timestamp: new Date(),
          reviewed: true,
          reviewedBy: new ObjectId(session.user.id),
          reviewedAt: new Date(),
        },
      },
    } as never
  );
  return NextResponse.json({ ok: true });
}
