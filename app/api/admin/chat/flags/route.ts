import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { isAdminLike } from "@/lib/auth/rbac";
import { ObjectId } from "mongodb";

export async function GET() {
  const session = await getSession();
  if (!session?.user?.id || !isAdminLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const db = await getDb();
  const flags = await db
    .collection(COL.gpsChatFlags)
    .find({ schoolId: new ObjectId(session.user.schoolId) })
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray();
  return NextResponse.json({ flags });
}
