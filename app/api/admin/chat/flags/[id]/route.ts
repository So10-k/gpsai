import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { isAdminLike } from "@/lib/auth/rbac";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user?.id || !isAdminLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = (await req.json()) as { status?: string; notes?: string };
  const db = await getDb();
  const schoolId = new ObjectId(session.user.schoolId);
  const oid = new ObjectId(id);
  const hit = await db.collection(COL.gpsChatFlags).findOne({
    _id: oid,
    schoolId,
  });
  if (!hit) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  await db.collection(COL.gpsChatFlags).updateOne(
    { _id: oid, schoolId },
    {
      $set: {
        status: body.status || "reviewed",
        notes: body.notes,
        reviewedBy: new ObjectId(session.user.id),
        reviewedAt: new Date(),
      },
    } as never
  );
  return NextResponse.json({ ok: true });
}
