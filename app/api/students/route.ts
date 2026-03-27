import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getSession } from "@/lib/auth/session";
import { isTeacherLike, isAdminLike } from "@/lib/auth/rbac";
import type { UserDoc } from "@/lib/types";

export async function GET() {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isTeacherLike(session.user.role) && !isAdminLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const db = await getDb();
  const schoolId = new ObjectId(session.user.schoolId);
  const students = await db
    .collection<UserDoc>(COL.users)
    .find({
      schoolId,
      role: "student",
      isActive: true,
    })
    .project({ email: 1, name: 1, grade: 1 })
    .limit(500)
    .toArray();

  return NextResponse.json({
    students: students.map((s) => ({
      id: s._id.toHexString(),
      email: s.email,
      name: s.name,
      grade: s.grade,
    })),
  });
}
