import { ObjectId, type Db } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import type { ConversationDoc, SpaceDoc } from "@/lib/types";
import { getJsonBody, requireUser, withRateLimit } from "@/lib/api-helpers";
import { layer1Block, SPACE_GUARDRAILS } from "@/lib/safety";
import { classifySafety, streamSpaceChat } from "@/lib/groq";
import { notifyTeacherSocket } from "@/lib/socket-notify";
import { nanoid } from "nanoid";
import { buildSpaceOpeningMessage } from "@/lib/space-opening";

const HOLDING =
  "Thanks for sharing. A trusted adult at school may follow up with you. If you need help right now, please talk to your teacher or school counselor.";

function isDuplicateKeyError(e: unknown): boolean {
  return (
    typeof e === "object" &&
    e !== null &&
    "code" in e &&
    (e as { code: number }).code === 11000
  );
}

function spaceOpeningAssistantMessage(space: SpaceDoc) {
  return {
    role: "assistant" as const,
    content: buildSpaceOpeningMessage(space),
    timestamp: new Date(),
  };
}

async function getOrCreateOpenConversation(
  db: Db,
  spaceOid: ObjectId,
  studentId: ObjectId,
  space: SpaceDoc
): Promise<{ conv: ConversationDoc; created: boolean }> {
  let conv = await db.collection<ConversationDoc>(COL.conversations).findOne({
    spaceId: spaceOid,
    studentId,
    sessionEnd: { $exists: false },
  });
  if (conv) return { conv, created: false };

  const welcome = spaceOpeningAssistantMessage(space);
  const doc = {
    spaceId: spaceOid,
    studentId,
    teacherId: space.createdBy,
    schoolId: space.schoolId,
    messages: [welcome],
    safetyFlags: [],
    sessionStart: new Date(),
    totalMessages: 1,
    createdAt: new Date(),
  };

  try {
    const ins = await db.collection(COL.conversations).insertOne(doc);
    const created = await db
      .collection<ConversationDoc>(COL.conversations)
      .findOne({ _id: ins.insertedId });
    if (!created) throw new Error("conversation insert failed");
    return { conv: created, created: true };
  } catch (e) {
    if (isDuplicateKeyError(e)) {
      conv = await db.collection<ConversationDoc>(COL.conversations).findOne({
        spaceId: spaceOid,
        studentId,
        sessionEnd: { $exists: false },
      });
      if (conv) return { conv, created: false };
    }
    throw e;
  }
}

/** Load or start the student’s open Space session (includes opening assistant message). */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: spaceIdParam } = await params;
  const u = await requireUser();
  if ("error" in u) return u.error;
  const { session } = u;
  if (session.user.role !== "student") {
    return Response.json({ error: "Students only" }, { status: 403 });
  }

  let spaceOid: ObjectId;
  try {
    spaceOid = new ObjectId(spaceIdParam);
  } catch {
    return Response.json({ error: "Invalid space" }, { status: 400 });
  }

  const db = await getDb();
  const space = await db.collection<SpaceDoc>(COL.spaces).findOne({
    _id: spaceOid,
    isActive: true,
  });
  if (!space) {
    return Response.json({ error: "Space not found" }, { status: 404 });
  }
  const studentId = new ObjectId(session.user.id);
  if (!space.assignedStudents.some((x) => x.equals(studentId))) {
    return Response.json({ error: "Not assigned" }, { status: 403 });
  }

  const { conv, created } = await getOrCreateOpenConversation(
    db,
    spaceOid,
    studentId,
    space
  );
  if (created) {
    await notifyTeacherSocket(space.createdBy.toHexString(), "student:session_start", {
      studentId: studentId.toHexString(),
      spaceId: spaceOid.toHexString(),
      conversationId: conv._id.toHexString(),
    });
  }

  return Response.json({
    conversationId: conv._id.toHexString(),
    messages: conv.messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  });
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: spaceIdParam } = await params;
  const u = await requireUser();
  if ("error" in u) return u.error;
  const { session } = u;
  if (session.user.role !== "student") {
    return new Response(JSON.stringify({ error: "Students only" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }
  const rl = withRateLimit(session, "space_chat");
  if (rl) return rl;

  let spaceOid: ObjectId;
  try {
    spaceOid = new ObjectId(spaceIdParam);
  } catch {
    return new Response(JSON.stringify({ error: "Invalid space" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const body = await getJsonBody<{
    message: string;
    conversationId?: string;
    mode?: "simpler" | "deeper" | "normal";
  }>(req);
  const rawMessage = (body.message || "").trim();
  if (!rawMessage) {
    return new Response(JSON.stringify({ error: "Empty message" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const b = layer1Block(rawMessage);
  if (b.blocked) {
    return new Response(
      JSON.stringify({ error: "Message blocked", reason: b.reason }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const db = await getDb();
  const space = await db.collection<SpaceDoc>(COL.spaces).findOne({
    _id: spaceOid,
    isActive: true,
  });
  if (!space) {
    return new Response(JSON.stringify({ error: "Space not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }
  const studentId = new ObjectId(session.user.id);
  if (!space.assignedStudents.some((x) => x.equals(studentId))) {
    return new Response(JSON.stringify({ error: "Not assigned" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  const safety = await classifySafety(rawMessage);
  const critical =
    !safety.safe &&
    (safety.severity === "critical" ||
      ["self_harm", "crisis", "abuse"].includes(safety.category));

  let convId: ObjectId;
  if (body.conversationId) {
    try {
      convId = new ObjectId(body.conversationId);
    } catch {
      return new Response(JSON.stringify({ error: "Invalid conversation" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    const belongs = await db.collection<ConversationDoc>(COL.conversations).findOne({
      _id: convId,
      spaceId: spaceOid,
      studentId,
      sessionEnd: { $exists: false },
    });
    if (!belongs) {
      return new Response(JSON.stringify({ error: "Invalid conversation" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
  } else {
    const { conv, created } = await getOrCreateOpenConversation(
      db,
      spaceOid,
      studentId,
      space
    );
    convId = conv._id;
    if (created) {
      await notifyTeacherSocket(space.createdBy.toHexString(), "student:session_start", {
        studentId: studentId.toHexString(),
        spaceId: spaceOid.toHexString(),
        conversationId: convId.toHexString(),
      });
    }
  }

  const userMsg = {
    role: "user" as const,
    content: rawMessage,
    timestamp: new Date(),
    flagged: !safety.safe,
    flagReason: !safety.safe ? safety.category : undefined,
  };

  await db.collection(COL.conversations).updateOne(
    { _id: convId },
    {
      $push: { messages: userMsg },
      $inc: { totalMessages: 1 },
      $set: { "learningSignals.questionsAsked": 1 },
    } as never
  );

  await notifyTeacherSocket(space.createdBy.toHexString(), "student:message", {
    studentId: studentId.toHexString(),
    spaceId: spaceOid.toHexString(),
    conversationId: convId.toHexString(),
    preview: rawMessage.slice(0, 120),
    timestamp: new Date().toISOString(),
  });

  if (critical) {
    await db.collection(COL.safetyAlerts).insertOne({
      conversationId: convId,
      studentId,
      schoolId: space.schoolId,
      type: safety.category,
      severity: safety.severity,
      triggerMessage: rawMessage.slice(0, 2000),
      context: [],
      status: "unreviewed",
      createdAt: new Date(),
    });
    await notifyTeacherSocket(space.createdBy.toHexString(), "safety:alert", {
      alertId: nanoid(),
      severity: safety.severity,
      studentId: studentId.toHexString(),
      category: safety.category,
    });
    const assistantMsg = {
      role: "assistant" as const,
      content: HOLDING,
      timestamp: new Date(),
    };
    await db.collection(COL.conversations).updateOne(
      { _id: convId },
      { $push: { messages: assistantMsg }, $inc: { totalMessages: 1 } } as never
    );
    const enc = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(
          enc.encode(
            `data: ${JSON.stringify({ type: "conversationId", id: convId.toHexString() })}\n\n`
          )
        );
        controller.enqueue(
          enc.encode(`data: ${JSON.stringify({ type: "token", text: HOLDING })}\n\n`)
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

  const conv = await db.collection<ConversationDoc>(COL.conversations).findOne({
    _id: convId,
  });
  const history =
    conv?.messages.map((m) => ({
      role: m.role,
      content: m.content,
    })) || [];

  let studentContent = rawMessage;
  if (body.mode === "simpler") {
    studentContent = `[Student tapped "I don't understand" — explain more simply]\n${rawMessage}`;
  } else if (body.mode === "deeper") {
    studentContent = `[Student wants to go deeper — expand with more detail]\n${rawMessage}`;
  }

  const messagesForModel = [
    ...history.slice(0, -1),
    { role: "user" as const, content: studentContent },
  ];

  const system =
    space.systemPrompt +
    "\n\n" +
    SPACE_GUARDRAILS +
    `\nReading level mode: ${space.settings.readingLevel}. Tone: ${space.settings.tone}.`;

  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      controller.enqueue(
        enc.encode(
          `data: ${JSON.stringify({ type: "conversationId", id: convId.toHexString() })}\n\n`
        )
      );
      let full = "";
      try {
        const groqStream = await streamSpaceChat({
          systemPrompt: system,
          messages: messagesForModel,
          maxTokens: space.settings.maxResponseLength,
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
        const err =
          e instanceof Error ? e.message : "AI unavailable. Try again later.";
        controller.enqueue(
          enc.encode(`data: ${JSON.stringify({ type: "error", message: err })}\n\n`)
        );
      }
      const assistantMsg = {
        role: "assistant" as const,
        content: full || " ",
        timestamp: new Date(),
      };
      await db.collection(COL.conversations).updateOne(
        { _id: convId },
        { $push: { messages: assistantMsg }, $inc: { totalMessages: 1 } } as never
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
