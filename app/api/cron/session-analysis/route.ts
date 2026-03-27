import { NextResponse } from "next/server";
import { verifyCron } from "@/lib/cron-auth";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { runSessionInsight } from "@/lib/groq";
import type { ConversationDoc } from "@/lib/types";

async function handle(req: Request) {
  if (!verifyCron(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = await getDb();
  const ended = await db
    .collection<ConversationDoc>(COL.conversations)
    .find({
      sessionEnd: { $exists: true },
      sessionInsight: { $exists: false },
    })
    .limit(20)
    .toArray();
  let n = 0;
  for (const c of ended) {
    const insight = await runSessionInsight(
      c.messages.map((m) => ({ role: m.role, content: m.content }))
    );
    if (insight) {
      await db.collection(COL.conversations).updateOne(
        { _id: c._id },
        { $set: { sessionInsight: insight } } as never
      );
      n++;
    }
  }
  return NextResponse.json({ processed: n });
}

export const GET = handle;
export const POST = handle;
