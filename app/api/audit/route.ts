import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { ObjectId } from "mongodb";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session?.user?.id || session.user.role !== "district_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const limit = Math.min(Number(searchParams.get("limit")) || 100, 500);
  const db = await getDb();
  const logs = await db
    .collection(COL.auditLogs)
    .find({})
    .sort({ timestamp: -1 })
    .limit(limit)
    .toArray();
  return NextResponse.json({
    logs: logs.map((l) => {
      const d = l as unknown as {
        performedBy?: ObjectId;
        targetUserId?: ObjectId;
        resourceId?: ObjectId;
      };
      return {
        ...l,
        _id: l._id.toHexString(),
        performedBy: d.performedBy?.toHexString(),
        targetUserId: d.targetUserId?.toHexString(),
        resourceId: d.resourceId?.toHexString(),
      };
    }),
  });
}
