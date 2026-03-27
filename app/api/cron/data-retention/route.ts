import { NextResponse } from "next/server";
import { verifyCron } from "@/lib/cron-auth";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";

/** Soft-delete old conversations; skips those with safety flags. */
async function handle(req: Request) {
  if (!verifyCron(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const yearMs = 365 * 24 * 60 * 60 * 1000;
  const before = new Date(Date.now() - yearMs);
  const db = await getDb();
  const r = await db.collection(COL.conversations).updateMany(
    {
      createdAt: { $lt: before },
      "safetyFlags.0": { $exists: false },
    },
    { $set: { sessionEnd: new Date(), retentionPurged: true } } as never
  );
  return NextResponse.json({ modified: r.modifiedCount });
}

export const GET = handle;
export const POST = handle;
