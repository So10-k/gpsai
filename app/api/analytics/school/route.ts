import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { isAdminLike } from "@/lib/auth/rbac";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { getSchoolAnalyticsPayload } from "@/lib/analytics/school-stats";

export async function GET() {
  const session = await getSession();
  if (!session?.user?.id || !isAdminLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!session.user.schoolId) {
    return NextResponse.json({ error: "Missing school" }, { status: 400 });
  }
  const db = await getDb();
  const schoolId = new ObjectId(session.user.schoolId);
  const data = await getSchoolAnalyticsPayload(db, schoolId);
  return NextResponse.json(data);
}
