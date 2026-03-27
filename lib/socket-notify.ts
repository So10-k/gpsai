import { env } from "@/lib/env";
import { log } from "@/lib/logger";

export async function notifyTeacherSocket(
  teacherId: string,
  event: string,
  payload: Record<string, unknown>
) {
  const base = env.SOCKET_SERVER_URL;
  const secret = env.SOCKET_SECRET;
  if (!base || !secret) return;
  try {
    await fetch(`${base.replace(/\/$/, "")}/internal/emit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-socket-secret": secret,
      },
      body: JSON.stringify({
        room: `teacher:${teacherId}`,
        event,
        payload,
      }),
    });
  } catch (e) {
    log("warn", "socket_notify_failed", { teacherId, event, error: String(e) });
  }
}
