import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { isTeacherLike } from "@/lib/auth/rbac";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { getTeacherAnalyticsPayload } from "@/lib/analytics/teacher-stats";

export async function GET() {
  const session = await getSession();
  if (!session?.user?.id || !isTeacherLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!session.user.schoolId) {
    return NextResponse.json({ error: "Missing school" }, { status: 400 });
  }
  const db = await getDb();
  const teacherId = new ObjectId(session.user.id);
  const schoolId = new ObjectId(session.user.schoolId);
  const data = await getTeacherAnalyticsPayload(db, teacherId, schoolId);
  return NextResponse.json(data);
}
