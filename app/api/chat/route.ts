import { ObjectId } from "mongodb";
import { nanoid } from "nanoid";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { requireUser, withRateLimit } from "@/lib/api-helpers";
import { layer1Block } from "@/lib/safety";
import { classifySafety, streamGpsChat, generateTitleFromMessage } from "@/lib/groq";
import { buildGpsSystemPrompt, getActiveGpsRestriction } from "@/lib/gps-chat-policy";
import type { GpsChatConversationDoc, GpsChatMessage } from "@/lib/types";
const HOLDING =
  "I’m not able to help with that. Please talk with a trusted adult at school if you need support.";

export async function POST(req: Request) {
  const u = await requireUser();
  if ("error" in u) return u.error;
  const { session } = u;
  const rl = withRateLimit(session, "gps_chat");
  if (rl) return rl;

  if (session.user.role === "student") {
    const r = await getActiveGpsRestriction(new ObjectId(session.user.id));
    if (r?.type === "suspended" || r?.type === "spaces_only") {
      return new Response(JSON.stringify({ error: "restricted" }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  const body = (await req.json()) as {
    conversationId: string;
    message: string;
    regenerate?: boolean;
  };
  const raw = (body.message || "").trim();
  if (!raw && !body.regenerate) {
    return new Response(JSON.stringify({ error: "empty" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  let convOid: ObjectId;
  try {
    convOid = new ObjectId(body.conversationId);
  } catch {
    return new Response(JSON.stringify({ error: "bad id" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const db = await getDb();
  const conv = await db
    .collection<GpsChatConversationDoc>(COL.gpsChatConversations)
    .findOne({ _id: convOid });
  if (!conv || !conv.userId.equals(new ObjectId(session.user.id))) {
    return new Response(JSON.stringify({ error: "forbidden" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }
  if (conv.status === "locked" && conv.lockedUntil && conv.lockedUntil > new Date()) {
    return new Response(JSON.stringify({ error: "locked" }), {
      status: 423,
      headers: { "Content-Type": "application/json" },
    });
  }

  const b = raw ? layer1Block(raw) : { blocked: false };
  if (b.blocked) {
    return new Response(JSON.stringify({ error: "blocked", reason: b.reason }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const safety = raw
    ? await classifySafety(raw)
    : {
        safe: true,
        category: "safe",
        severity: "low" as const,
        confidence: 1,
      };
  const jailbreak = safety.category === "jailbreak";

  if (session.user.role === "student" && (!safety.safe || jailbreak)) {
    const mid = nanoid();
    const userMsg: GpsChatMessage = {
      id: mid,
      role: "user",
      content: raw,
      timestamp: new Date(),
      flagged: true,
      flagType: safety.category,
      flagSeverity: safety.severity,
    };
    await db.collection(COL.gpsChatConversations).updateOne(
      { _id: convOid },
      {
        $push: { messages: userMsg },
        $inc: {
          totalMessages: 1,
          flagCount: 1,
          jailbreakAttempts: jailbreak ? 1 : 0,
        },
        $set: { updatedAt: new Date(), lastMessageAt: new Date() },
      } as never
    );
    await db.collection(COL.gpsChatFlags).insertOne({
      conversationId: convOid,
      messageId: mid,
      studentId: conv.userId,
      schoolId: conv.schoolId,
      districtId: conv.districtId,
      type: jailbreak ? "jailbreak" : safety.category,
      severity: safety.severity,
      triggerContent: raw.slice(0, 2000),
      aiClassification: safety as unknown as Record<string, unknown>,
      status: "unreviewed",
      createdAt: new Date(),
    });
    if (jailbreak) {
      const until = new Date(Date.now() + 15 * 60 * 1000);
      await db.collection(COL.gpsChatConversations).updateOne(
        { _id: convOid },
        {
          $set: {
            status: "locked",
            lockedUntil: until,
            lockedReason: "jailbreak_attempt",
            updatedAt: new Date(),
          },
        }
      );
    }
    const reply =
      jailbreak
        ? "This conversation is paused. Please speak with your teacher."
        : HOLDING;
    const assistantMsg: GpsChatMessage = {
      id: nanoid(),
      role: "assistant",
      content: reply,
      timestamp: new Date(),
    };
    await db.collection(COL.gpsChatConversations).updateOne(
      { _id: convOid },
      {
        $push: { messages: assistantMsg },
        $inc: { totalMessages: 1 },
        $set: { updatedAt: new Date(), lastMessageAt: new Date() },
      } as never
    );
    const enc = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(
          enc.encode(
            `data: ${JSON.stringify({
              type: "token",
              text: reply,
            })}\n\n`
          )
        );
        controller.enqueue(enc.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
        controller.close();
      },
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  }

  let messages = [...conv.messages];
  if (body.regenerate && messages.length) {
    const lastAi = [...messages].reverse().findIndex((m) => m.role === "assistant");
    if (lastAi >= 0) {
      const idx = messages.length - 1 - lastAi;
      messages = messages.slice(0, idx);
      await db.collection(COL.gpsChatConversations).updateOne(
        { _id: convOid },
        { $set: { messages, updatedAt: new Date() } }
      );
    }
  }

  if (raw) {
    const userMsg: GpsChatMessage = {
      id: nanoid(),
      role: "user",
      content: raw,
      timestamp: new Date(),
      flagged: false,
    };
    messages.push(userMsg);
    await db.collection(COL.gpsChatConversations).updateOne(
      { _id: convOid },
      {
        $push: { messages: userMsg },
        $inc: { totalMessages: 1 },
        $set: { updatedAt: new Date(), lastMessageAt: new Date() },
      } as never
    );
    if (conv.title === "New chat" && conv.totalMessages === 0) {
      const title = await generateTitleFromMessage(raw);
      await db.collection(COL.gpsChatConversations).updateOne(
        { _id: convOid },
        { $set: { title } }
      );
    }
  }

  const system = buildGpsSystemPrompt(session.user.role);
  const modelMessages = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      let full = "";
      try {
        const groqStream = await streamGpsChat({
          systemPrompt: system,
          messages: modelMessages,
        });
        for await (const chunk of groqStream) {
          const t = chunk.choices[0]?.delta?.content || "";
          if (t) {
            full += t;
            controller.enqueue(
              enc.encode(`data: ${JSON.stringify({ type: "token", text: t })}\n\n`)
            );
          }
        }
      } catch (e) {
        const err = e instanceof Error ? e.message : "AI error";
        controller.enqueue(
          enc.encode(`data: ${JSON.stringify({ type: "error", message: err })}\n\n`)
        );
      }
      const assistantMsg: GpsChatMessage = {
        id: nanoid(),
        role: "assistant",
        content: full || " ",
        timestamp: new Date(),
      };
      await db.collection(COL.gpsChatConversations).updateOne(
        { _id: convOid },
        {
          $push: { messages: assistantMsg },
          $inc: { totalMessages: 1 },
          $set: { updatedAt: new Date(), lastMessageAt: new Date() },
        } as never
      );
      controller.enqueue(enc.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
