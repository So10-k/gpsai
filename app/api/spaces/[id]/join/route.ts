import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getSession } from "@/lib/auth/session";
import type { SpaceDoc } from "@/lib/types";
import { getJsonBody, rejectIfMustChangePassword } from "@/lib/api-helpers";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user?.id || session.user.role !== "student") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const block = rejectIfMustChangePassword(session);
  if (block) return block;
  const body = await getJsonBody<{ code?: string }>(req);
  const code = (body.code || "").trim().toUpperCase();
  let oid: ObjectId;
  try {
    oid = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const db = await getDb();
  const space = await db.collection<SpaceDoc>(COL.spaces).findOne({
    _id: oid,
    joinCode: code,
    isActive: true,
  });
  if (!space) {
    return NextResponse.json({ error: "Invalid code or space" }, { status: 400 });
  }
  if (!space.schoolId.equals(new ObjectId(session.user.schoolId))) {
    return NextResponse.json({ error: "Wrong school" }, { status: 403 });
  }
  const uid = new ObjectId(session.user.id);
  if (!space.assignedStudents.some((x) => x.equals(uid))) {
    await db.collection(COL.spaces).updateOne(
      { _id: oid },
      { $addToSet: { assignedStudents: uid }, $set: { updatedAt: new Date() } }
    );
  }
  return NextResponse.json({ ok: true, spaceId: oid.toHexString() });
}
