import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getSession } from "@/lib/auth/session";
import { isTeacherLike } from "@/lib/auth/rbac";
import type { SpaceDoc } from "@/lib/types";
import { defaultSpaceSettings } from "@/lib/default-space-settings";
import { getJsonBody } from "@/lib/api-helpers";

function serialize(s: SpaceDoc) {
  return {
    ...s,
    _id: s._id.toHexString(),
    createdBy: s.createdBy.toHexString(),
    schoolId: s.schoolId.toHexString(),
    assignedStudents: s.assignedStudents.map((x) => x.toHexString()),
  };
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let oid: ObjectId;
  try {
    oid = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const db = await getDb();
  const space = await db.collection<SpaceDoc>(COL.spaces).findOne({ _id: oid });
  if (!space) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const uid = new ObjectId(session.user.id);
  const canTeacher =
    isTeacherLike(session.user.role) &&
    space.createdBy.equals(uid) &&
    space.schoolId.equals(new ObjectId(session.user.schoolId));
  const canStudent =
    session.user.role === "student" &&
    space.assignedStudents.some((x) => x.equals(uid)) &&
    space.schoolId.equals(new ObjectId(session.user.schoolId));

  if (!canTeacher && !canStudent) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ space: serialize(space) });
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user?.id || !isTeacherLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  let oid: ObjectId;
  try {
    oid = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const db = await getDb();
  const space = await db.collection<SpaceDoc>(COL.spaces).findOne({ _id: oid });
  if (!space) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (
    !space.createdBy.equals(new ObjectId(session.user.id)) ||
    !space.schoolId.equals(new ObjectId(session.user.schoolId))
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await getJsonBody<Partial<SpaceDoc>>(req);
  const settings = {
    ...defaultSpaceSettings,
    ...space.settings,
    ...(body.settings || {}),
  };
  const update = {
    ...(body.title != null ? { title: String(body.title).slice(0, 200) } : {}),
    ...(body.description != null
      ? { description: String(body.description).slice(0, 2000) }
      : {}),
    ...(body.systemPrompt != null
      ? { systemPrompt: String(body.systemPrompt).slice(0, 12000) }
      : {}),
    ...(body.subjectArea != null ? { subjectArea: body.subjectArea } : {}),
    ...(body.gradeLevel != null ? { gradeLevel: body.gradeLevel } : {}),
    ...(body.type != null ? { type: body.type } : {}),
    settings,
    ...(body.assignedStudents != null
      ? {
          assignedStudents: (body.assignedStudents as unknown as string[]).map(
            (x) => new ObjectId(x)
          ),
        }
      : {}),
    ...(body.isActive != null ? { isActive: Boolean(body.isActive) } : {}),
    updatedAt: new Date(),
  };

  await db.collection(COL.spaces).updateOne({ _id: oid }, { $set: update });
  const next = await db.collection<SpaceDoc>(COL.spaces).findOne({ _id: oid });
  return NextResponse.json({ space: next ? serialize(next) : null });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user?.id || !isTeacherLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  let oid: ObjectId;
  try {
    oid = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const db = await getDb();
  const space = await db.collection<SpaceDoc>(COL.spaces).findOne({ _id: oid });
  if (!space) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (
    !space.createdBy.equals(new ObjectId(session.user.id)) ||
    !space.schoolId.equals(new ObjectId(session.user.schoolId))
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await db.collection(COL.spaces).updateOne(
    { _id: oid },
    { $set: { isActive: false, updatedAt: new Date() } }
  );
  return NextResponse.json({ ok: true });
}
