import { NextResponse } from "next/server";
import { verifyCron } from "@/lib/cron-auth";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";

async function handle(req: Request) {
  if (!verifyCron(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = await getDb();
  const cutoff = new Date(Date.now() - 10 * 60 * 1000);
  const r = await db.collection(COL.safetyAlerts).updateMany(
    {
      status: "unreviewed",
      severity: "critical",
      createdAt: { $lt: cutoff },
    },
    { $set: { status: "escalated" } } as never
  );
  return NextResponse.json({ modified: r.modifiedCount });
}

export const GET = handle;
export const POST = handle;
