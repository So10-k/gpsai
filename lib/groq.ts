import Groq from "groq-sdk";
import { env } from "@/lib/env";
import {
  SAFETY_CLASSIFICATION_PROMPT,
  SESSION_ANALYSIS_PROMPT,
} from "@/lib/safety";

// const MODEL_MAIN = "llama-3.3-70b-versatile";
const MODEL_MAIN = "llama-3.1-8b-instant";
const MODEL_FAST = "llama-3.1-8b-instant";

export function getGroq(): Groq | null {
  if (!env.GROQ_API_KEY) return null;
  return new Groq({ apiKey: env.GROQ_API_KEY });
}

export type SafetyResult = {
  safe: boolean;
  category: string;
  severity: "low" | "medium" | "high" | "critical";
  confidence: number;
};

export async function classifySafety(
  studentMessage: string
): Promise<SafetyResult> {
  const groq = getGroq();
  if (!groq) {
    return { safe: true, category: "safe", severity: "low", confidence: 0 };
  }
  const completion = await groq.chat.completions.create({
    model: MODEL_FAST,
    messages: [
      { role: "system", content: SAFETY_CLASSIFICATION_PROMPT },
      { role: "user", content: studentMessage.slice(0, 4000) },
    ],
    response_format: { type: "json_object" },
    max_tokens: 200,
    temperature: 0,
  });
  const raw = completion.choices[0]?.message?.content || "{}";
  try {
    const j = JSON.parse(raw) as Partial<SafetyResult>;
    return {
      safe: Boolean(j.safe),
      category: String(j.category || "safe"),
      severity: (j.severity as SafetyResult["severity"]) || "low",
      confidence: Number(j.confidence) || 0,
    };
  } catch {
    return { safe: true, category: "safe", severity: "low", confidence: 0 };
  }
}

export async function streamSpaceChat(params: {
  systemPrompt: string;
  messages: { role: "user" | "assistant" | "system"; content: string }[];
  maxTokens?: number;
}) {
  const groq = getGroq();
  if (!groq) throw new Error("GROQ_API_KEY not configured");
  return groq.chat.completions.create({
    model: MODEL_MAIN,
    messages: [
      { role: "system", content: params.systemPrompt },
      ...params.messages.filter((m) => m.role !== "system"),
    ],
    stream: true,
    temperature: 0.7,
    max_tokens: params.maxTokens ?? 1024,
  });
}

export async function streamGpsChat(params: {
  systemPrompt: string;
  messages: { role: "user" | "assistant" | "system"; content: string }[];
  maxTokens?: number;
}) {
  const groq = getGroq();
  if (!groq) throw new Error("GROQ_API_KEY not configured");
  return groq.chat.completions.create({
    model: MODEL_MAIN,
    messages: [
      { role: "system", content: params.systemPrompt },
      ...params.messages.filter((m) => m.role !== "system"),
    ],
    stream: true,
    temperature: 0.7,
    max_tokens: params.maxTokens ?? 2048,
  });
}

export async function generateTitleFromMessage(firstUserMessage: string) {
  const groq = getGroq();
  if (!groq) return firstUserMessage.slice(0, 48) + (firstUserMessage.length > 48 ? "…" : "");
  const c = await groq.chat.completions.create({
    model: MODEL_FAST,
    messages: [
      {
        role: "system",
        content:
          "Reply with a short 3-6 word conversation title, no quotes, school-appropriate.",
      },
      { role: "user", content: firstUserMessage.slice(0, 500) },
    ],
    max_tokens: 40,
    temperature: 0.5,
  });
  return (c.choices[0]?.message?.content || "New chat").trim().slice(0, 80);
}

export async function runSessionInsight(messages: { role: string; content: string }[]) {
  const groq = getGroq();
  if (!groq) return null;
  const c = await groq.chat.completions.create({
    model: MODEL_FAST,
    messages: [
      { role: "system", content: SESSION_ANALYSIS_PROMPT },
      {
        role: "user",
        content: JSON.stringify(messages.slice(-40)),
      },
    ],
    response_format: { type: "json_object" },
    max_tokens: 500,
    temperature: 0.3,
  });
  const raw = c.choices[0]?.message?.content;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export { MODEL_MAIN, MODEL_FAST };
