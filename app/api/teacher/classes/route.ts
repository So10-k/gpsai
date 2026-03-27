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

export async function GET() {
  const session = await getSession();
  const denied = requireTeacher(session);
  if (denied) return denied;
  const db = await getDb();
  const teacherId = new ObjectId(session!.user.id);
  const schoolId = new ObjectId(session!.user.schoolId);
  const list = await db
    .collection<ClassDoc>(COL.classes)
    .find({ teacherId, schoolId })
    .sort({ updatedAt: -1 })
    .toArray();
  return NextResponse.json({
    classes: list.map((c) => ({
      id: c._id.toHexString(),
      name: c.name,
      description: c.description ?? "",
      studentIds: c.studentIds.map((x) => x.toHexString()),
      updatedAt: c.updatedAt.toISOString(),
    })),
  });
}

export async function POST(req: Request) {
  const session = await getSession();
  const denied = requireTeacher(session);
  if (denied) return denied;
  const body = (await req.json()) as {
    name?: string;
    description?: string;
    studentIds?: string[];
  };
  const name = body.name?.trim();
  if (!name) {
    return NextResponse.json({ error: "name required" }, { status: 400 });
  }
  const db = await getDb();
  const schoolId = new ObjectId(session!.user.schoolId);
  const teacherId = new ObjectId(session!.user.id);
  const school = await db.collection(COL.schools).findOne({ _id: schoolId });
  if (!school) {
    return NextResponse.json({ error: "School not found" }, { status: 400 });
  }
  let studentIds: ObjectId[] = [];
  if (body.studentIds?.length) {
    try {
      studentIds = body.studentIds.map((id) => new ObjectId(id));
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
  }
  const now = new Date();
  const doc: Omit<ClassDoc, "_id"> = {
    schoolId,
    districtId: school.districtId,
    teacherId,
    name,
    description: body.description?.trim() || undefined,
    studentIds,
    createdAt: now,
    updatedAt: now,
  };
  const r = await db.collection(COL.classes).insertOne(doc);
  return NextResponse.json({
    id: r.insertedId.toHexString(),
  });
}
