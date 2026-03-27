import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { isAdminLike } from "@/lib/auth/rbac";
import { writeAuditLog } from "@/lib/audit";
import type { GpsChatConversationDoc, UserDoc } from "@/lib/types";

export async function GET(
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
  const db = await getDb();
  const user = await db.collection<UserDoc>(COL.users).findOne({ _id: sid });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!user.schoolId.equals(new ObjectId(session.user.schoolId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await writeAuditLog({
    action: "Admin GPS Chat profile",
    performedBy: new ObjectId(session.user.id),
    targetUserId: sid,
    resourceType: "gps_chat",
    ipAddress: req.headers.get("x-forwarded-for") || undefined,
    userAgent: req.headers.get("user-agent") || undefined,
  });
  const convs = await db
    .collection<GpsChatConversationDoc>(COL.gpsChatConversations)
    .find({ userId: sid })
    .sort({ lastMessageAt: -1 })
    .toArray();
  const flags = await db
    .collection(COL.gpsChatFlags)
    .find({ studentId: sid })
    .sort({ createdAt: -1 })
    .toArray();
  return NextResponse.json({
    user: { name: user.name, email: user.email, grade: user.grade },
    conversations: convs,
    flags,
  });
}
