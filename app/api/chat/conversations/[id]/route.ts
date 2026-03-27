import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getSession } from "@/lib/auth/session";
import type { GpsChatConversationDoc } from "@/lib/types";
import { writeAuditLog } from "@/lib/audit";
import { isAdminLike } from "@/lib/auth/rbac";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let oid: ObjectId;
  try {
    oid = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const db = await getDb();
  const conv = await db
    .collection<GpsChatConversationDoc>(COL.gpsChatConversations)
    .findOne({ _id: oid });
  if (!conv) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const uid = new ObjectId(session.user.id);
  const owner = conv.userId.equals(uid);
  const admin =
    isAdminLike(session.user.role) &&
    conv.schoolId.equals(new ObjectId(session.user.schoolId));
  if (!owner && !admin && session.user.role !== "district_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (admin || session.user.role === "district_admin") {
    await writeAuditLog({
      action: "GET gps chat conversation",
      performedBy: uid,
      targetUserId: conv.userId,
      resourceType: "gps_chat",
      resourceId: oid,
      ipAddress: req.headers.get("x-forwarded-for") || undefined,
      userAgent: req.headers.get("user-agent") || undefined,
    });
  }
  return NextResponse.json({
    conversation: {
      ...conv,
      _id: conv._id.toHexString(),
      userId: conv.userId.toHexString(),
      schoolId: conv.schoolId.toHexString(),
      districtId: conv.districtId.toHexString(),
    },
  });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let oid: ObjectId;
  try {
    oid = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const body = (await req.json()) as { title?: string };
  const db = await getDb();
  const conv = await db
    .collection<GpsChatConversationDoc>(COL.gpsChatConversations)
    .findOne({ _id: oid });
  if (!conv || !conv.userId.equals(new ObjectId(session.user.id))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (body.title) {
    await db.collection(COL.gpsChatConversations).updateOne(
      { _id: oid },
      { $set: { title: body.title.slice(0, 120), updatedAt: new Date() } }
    );
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let oid: ObjectId;
  try {
    oid = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const db = await getDb();
  const conv = await db
    .collection<GpsChatConversationDoc>(COL.gpsChatConversations)
    .findOne({ _id: oid });
  if (!conv || !conv.userId.equals(new ObjectId(session.user.id))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await db
    .collection(COL.gpsChatConversations)
    .updateOne(
      { _id: oid },
      { $set: { status: "archived", updatedAt: new Date() } }
    );
  return NextResponse.json({ ok: true });
}
