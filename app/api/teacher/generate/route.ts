import { NextResponse } from "next/server";
import { getGroq, MODEL_MAIN } from "@/lib/groq";
import { requireUser, withRateLimit } from "@/lib/api-helpers";
import { isTeacherLike } from "@/lib/auth/rbac";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { ObjectId } from "mongodb";
import type { AssessmentDoc, LessonDoc } from "@/lib/types";

export async function POST(req: Request) {
  const u = await requireUser();
  if ("error" in u) return u.error;
  const { session } = u;
  if (!isTeacherLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const rl = withRateLimit(session, "teacher_generate");
  if (rl) return rl;
  const groq = getGroq();
  if (!groq) {
    return NextResponse.json({ error: "GROQ_API_KEY not set" }, { status: 503 });
  }
  const body = (await req.json()) as {
    kind: "lesson" | "quiz" | "rubric" | "email";
    input: string;
    save?: boolean;
  };
  const prompts: Record<string, string> = {
    lesson: `Create a lesson plan in markdown with objectives, warm-up, main activity, closure, differentiation, and CT Core Standards tags. Context:\n${body.input}`,
    quiz: `Create a short quiz as JSON with shape { title, questions:[{text,type,options,correctAnswer,points}] }. Context:\n${body.input}`,
    rubric: `Create a 4-point rubric in markdown table. Context:\n${body.input}`,
    email: `Draft a professional parent email. Context:\n${body.input}`,
  };
  const sys = prompts[body.kind] || body.input;
  const completion = await groq.chat.completions.create({
    model: MODEL_MAIN,
    messages: [
      { role: "system", content: sys },
      { role: "user", content: "Generate now." },
    ],
    max_tokens: 2500,
    temperature: 0.5,
  });
  const text = completion.choices[0]?.message?.content || "";
  if (body.save && body.kind === "lesson") {
    const db = await getDb();
    const doc: Omit<LessonDoc, "_id"> = {
      teacherId: new ObjectId(session.user.id),
      schoolId: new ObjectId(session.user.schoolId),
      title: "Generated lesson",
      subject: "General",
      gradeLevel: "K-12",
      objectives: [],
      content: text,
      attachments: [],
      standards: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const ins = await db.collection(COL.lessons).insertOne(doc);
    return NextResponse.json({ text, id: ins.insertedId.toHexString() });
  }
  if (body.save && body.kind === "quiz") {
    const db = await getDb();
    let questions: AssessmentDoc["questions"] = [];
    try {
      const j = JSON.parse(text) as { questions?: AssessmentDoc["questions"] };
      questions = j.questions || [];
    } catch {
      questions = [];
    }
    const doc: Omit<AssessmentDoc, "_id"> = {
      teacherId: new ObjectId(session.user.id),
      title: "Generated quiz",
      type: "quiz",
      questions,
      createdAt: new Date(),
    };
    const ins = await db.collection(COL.assessments).insertOne(doc);
    return NextResponse.json({ text, id: ins.insertedId.toHexString() });
  }
  return NextResponse.json({ text });
}
