import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { isAdminLike } from "@/lib/auth/rbac";
import { writeAuditLog } from "@/lib/audit";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user?.id || !isAdminLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = (await req.json()) as {
    type?: "suspended" | "spaces_only" | "monitored";
    reason?: string;
    endDate?: string | null;
  };
  const sid = new ObjectId(id);
  const db = await getDb();
  await db.collection(COL.gpsChatRestrictions).insertOne({
    studentId: sid,
    type: body.type || "spaces_only",
    reason: body.reason || "",
    imposedBy: new ObjectId(session.user.id),
    startDate: new Date(),
    endDate: body.endDate ? new Date(body.endDate) : null,
    isActive: true,
    createdAt: new Date(),
  });
  await writeAuditLog({
    action: "GPS Chat restriction",
    performedBy: new ObjectId(session.user.id),
    targetUserId: sid,
    resourceType: "gps_chat_restrictions",
    details: { type: body.type },
  });
  return NextResponse.json({ ok: true });
}
