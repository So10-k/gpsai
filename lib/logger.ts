import { env } from "@/lib/env";

type Level = "info" | "warn" | "error";

/** Structured log; sends to Axiom when AXIOM_TOKEN is set (fire-and-forget). */
export function log(level: Level, message: string, fields?: Record<string, unknown>) {
  const line = JSON.stringify({
    level,
    message,
    time: new Date().toISOString(),
    ...fields,
  });
  if (process.env.NODE_ENV === "development") {
    console[level === "error" ? "error" : level === "warn" ? "warn" : "log"](line);
  } else {
    console.log(line);
  }
  if (env.AXIOM_TOKEN && env.AXIOM_DATASET) {
    void fetch(`https://api.axiom.co/v1/datasets/${env.AXIOM_DATASET}/ingest`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.AXIOM_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([{ level, message, ...fields }]),
    }).catch(() => {});
  }
}
