import { env } from "@/lib/env";

export function verifyCron(req: Request): boolean {
  const secret = env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV === "development";
  const h = req.headers.get("authorization");
  return h === `Bearer ${secret}`;
}
