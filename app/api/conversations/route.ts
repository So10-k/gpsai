import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getSession } from "@/lib/auth/session";
import { isTeacherLike } from "@/lib/auth/rbac";
import type { ConversationDoc, SpaceDoc } from "@/lib/types";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session?.user?.id || !isTeacherLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const spaceId = searchParams.get("spaceId");
  if (!spaceId) {
    return NextResponse.json({ error: "spaceId required" }, { status: 400 });
  }
  let sid: ObjectId;
  try {
    sid = new ObjectId(spaceId);
  } catch {
    return NextResponse.json({ error: "Invalid spaceId" }, { status: 400 });
  }
  const db = await getDb();
  const space = await db.collection<SpaceDoc>(COL.spaces).findOne({ _id: sid });
  if (!space) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const uid = new ObjectId(session.user.id);
  const userSchool = new ObjectId(session.user.schoolId);
  const userDistrict = new ObjectId(session.user.districtId);

  if (session.user.role === "teacher") {
    if (!space.createdBy.equals(uid)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  } else if (session.user.role === "school_admin") {
    if (!space.schoolId.equals(userSchool)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  } else if (session.user.role === "district_admin") {
    const sch = await db.collection(COL.schools).findOne({ _id: space.schoolId });
    const districtId = sch && (sch as unknown as { districtId?: ObjectId }).districtId;
    if (!sch || !districtId?.equals(userDistrict)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const list = await db
    .collection<ConversationDoc>(COL.conversations)
    .find({ spaceId: sid })
    .sort({ sessionStart: -1 })
    .limit(200)
    .toArray();

  return NextResponse.json({
    conversations: list.map((c) => ({
      ...c,
      _id: c._id.toHexString(),
      spaceId: c.spaceId.toHexString(),
      studentId: c.studentId.toHexString(),
      teacherId: c.teacherId.toHexString(),
      schoolId: c.schoolId.toHexString(),
    })),
  });
}
