import { NextResponse } from "next/server";
import { verifyCron } from "@/lib/cron-auth";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getGroq, MODEL_FAST } from "@/lib/groq";
import type { GpsChatConversationDoc } from "@/lib/types";

async function handle(req: Request) {
  if (!verifyCron(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const groq = getGroq();
  if (!groq) return NextResponse.json({ skipped: true });
  const db = await getDb();
  const convs = await db
    .collection<GpsChatConversationDoc>(COL.gpsChatConversations)
    .find({ "messages.2": { $exists: true } })
    .limit(15)
    .toArray();
  let n = 0;
  for (const c of convs) {
    const last = c.messages[c.messages.length - 1]?.content?.slice(0, 500) || "";
    const completion = await groq.chat.completions.create({
      model: MODEL_FAST,
      messages: [
        {
          role: "system",
          content: 'Return JSON {"topics":["..."]} with 1-3 school subject topics.',
        },
        { role: "user", content: last },
      ],
      response_format: { type: "json_object" },
      max_tokens: 120,
    });
    const raw = completion.choices[0]?.message?.content || "{}";
    try {
      const j = JSON.parse(raw) as { topics?: string[] };
      const topics = j.topics || [];
      await db.collection(COL.gpsChatConversations).updateOne(
        { _id: c._id },
        {
          $set: {
            topicTags: topics,
            updatedAt: new Date(),
          },
        } as never
      );
      n++;
    } catch {
      /* skip */
    }
  }
  return NextResponse.json({ processed: n });
}

export const GET = handle;
export const POST = handle;
