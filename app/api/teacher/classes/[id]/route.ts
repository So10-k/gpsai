import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import type { ClassDoc } from "@/lib/types";

function requireTeacher(session: Awaited<ReturnType<typeof getSession>>) {
  if (!session?.user?.id || session.user.role !== "teacher") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!session.user.schoolId) {
    return NextResponse.json({ error: "Missing school" }, { status: 400 });
  }
  return null;
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  const denied = requireTeacher(session);
  if (denied) return denied;
  const { id } = await params;
  let cid: ObjectId;
  try {
    cid = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const body = (await req.json()) as {
    name?: string;
    description?: string | null;
    studentIds?: string[];
  };
  const db = await getDb();
  const schoolId = new ObjectId(session!.user.schoolId);
  const teacherId = new ObjectId(session!.user.id);
  const existing = await db.collection<ClassDoc>(COL.classes).findOne({
    _id: cid,
    teacherId,
    schoolId,
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const $set: Record<string, unknown> = { updatedAt: new Date() };
  if (body.name != null) {
    const n = body.name.trim();
    if (!n) return NextResponse.json({ error: "Invalid name" }, { status: 400 });
    $set.name = n;
  }
  if (body.description !== undefined) {
    $set.description = body.description?.trim() || null;
  }
  if (body.studentIds) {
    let studentIds: ObjectId[];
    try {
      studentIds = body.studentIds.map((x) => new ObjectId(x));
    } catch {
      return NextResponse.json({ error: "Invalid student id" }, { status: 400 });
    }
    const valid = await db.collection(COL.users).countDocuments({
      schoolId,
      role: "student",
      _id: { $in: studentIds },
    });
    if (valid !== studentIds.length) {
      return NextResponse.json(
        { error: "One or more students are not in your school" },
        { status: 400 }
      );
    }
    $set.studentIds = studentIds;
  }

  await db.collection(COL.classes).updateOne({ _id: cid }, { $set } as never);
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  const denied = requireTeacher(session);
  if (denied) return denied;
  const { id } = await params;
  let cid: ObjectId;
  try {
    cid = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const db = await getDb();
  const schoolId = new ObjectId(session!.user.schoolId);
  const teacherId = new ObjectId(session!.user.id);
  const r = await db.collection(COL.classes).deleteOne({
    _id: cid,
    teacherId,
    schoolId,
  });
  if (r.deletedCount === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
