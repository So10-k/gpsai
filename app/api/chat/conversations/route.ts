import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getSession } from "@/lib/auth/session";
import { rejectIfMustChangePassword } from "@/lib/api-helpers";
import type { GpsChatConversationDoc } from "@/lib/types";
import { getActiveGpsRestriction } from "@/lib/gps-chat-policy";

export async function GET() {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const block = rejectIfMustChangePassword(session);
  if (block) return block;
  const db = await getDb();
  const uid = new ObjectId(session.user.id);
  const list = await db
    .collection<GpsChatConversationDoc>(COL.gpsChatConversations)
    .find({ userId: uid })
    .sort({ lastMessageAt: -1 })
    .limit(100)
    .toArray();
  return NextResponse.json({
    conversations: list.map((c) => ({
      _id: c._id.toHexString(),
      title: c.title,
      lastMessageAt: c.lastMessageAt,
      totalMessages: c.totalMessages,
      status: c.status,
    })),
  });
}

export async function POST() {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const block = rejectIfMustChangePassword(session);
  if (block) return block;
  if (session.user.role === "student") {
    const r = await getActiveGpsRestriction(new ObjectId(session.user.id));
    if (r?.type === "suspended" || r?.type === "spaces_only") {
      return NextResponse.json({ error: "GPS Chat restricted" }, { status: 403 });
    }
  }
  const db = await getDb();
  const now = new Date();
  const doc: Omit<GpsChatConversationDoc, "_id"> = {
    userId: new ObjectId(session.user.id),
    schoolId: new ObjectId(session.user.schoolId),
    districtId: new ObjectId(session.user.districtId),
    title: "New chat",
    messages: [],
    totalMessages: 0,
    jailbreakAttempts: 0,
    flagCount: 0,
    status: "active",
    createdAt: now,
    updatedAt: now,
    lastMessageAt: now,
  };
  const ins = await db.collection(COL.gpsChatConversations).insertOne(doc);
  return NextResponse.json({ id: ins.insertedId.toHexString() });
}
