import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { requireUser } from "@/lib/api-helpers";
import type { GpsChatConversationDoc } from "@/lib/types";

export async function POST(req: Request) {
  const u = await requireUser();
  if ("error" in u) return u.error;
  const body = (await req.json()) as {
    conversationId?: string;
    messageId?: string;
    feedback?: "thumbs_up" | "thumbs_down";
  };
  if (!body.conversationId || !body.messageId || !body.feedback) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const db = await getDb();
  const cid = new ObjectId(body.conversationId);
  const conv = await db
    .collection<GpsChatConversationDoc>(COL.gpsChatConversations)
    .findOne({ _id: cid });
  if (!conv || !conv.userId.equals(new ObjectId(u.session.user.id))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const msgs = conv.messages.map((m) =>
    m.id === body.messageId ? { ...m, feedback: body.feedback } : m
  );
  await db
    .collection(COL.gpsChatConversations)
    .updateOne({ _id: cid }, { $set: { messages: msgs, updatedAt: new Date() } } as never);
  return NextResponse.json({ ok: true });
}
