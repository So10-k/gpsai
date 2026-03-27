import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { getDistrictAnalyticsPayload } from "@/lib/analytics/district-stats";

export async function GET() {
  const session = await getSession();
  if (!session?.user?.id || session.user.role !== "district_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!session.user.districtId) {
    return NextResponse.json({ error: "Missing district" }, { status: 400 });
  }
  const db = await getDb();
  const districtId = new ObjectId(session.user.districtId);
  const data = await getDistrictAnalyticsPayload(db, districtId);
  return NextResponse.json(data);
}
