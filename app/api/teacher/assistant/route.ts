import { NextResponse } from "next/server";
import { getGroq, MODEL_MAIN } from "@/lib/groq";
import { requireUser, withRateLimit } from "@/lib/api-helpers";
import { isTeacherLike } from "@/lib/auth/rbac";

export async function POST(req: Request) {
  const u = await requireUser();
  if ("error" in u) return u.error;
  const { session } = u;
  if (!isTeacherLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const rl = withRateLimit(session, "teacher_assistant");
  if (rl) return rl;
  const groq = getGroq();
  if (!groq) {
    return NextResponse.json({ error: "GROQ_API_KEY not set" }, { status: 503 });
  }
  const body = (await req.json()) as { messages?: { role: string; content: string }[] };
  const messages = body.messages || [];
  const completion = await groq.chat.completions.create({
    model: MODEL_MAIN,
    messages: [
      {
        role: "system",
        content:
          "You are a teacher planning assistant for Greenwich Public Schools. Be practical, standards-aware, and concise.",
      },
      ...messages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ],
    max_tokens: 2048,
    temperature: 0.6,
  });
  const text = completion.choices[0]?.message?.content || "";
  return NextResponse.json({ text });
}
