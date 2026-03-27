import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import type { GpsChatFlagDoc } from "@/lib/types";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session?.user?.id || session.user.role !== "district_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  let fid: ObjectId;
  try {
    fid = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const body = (await req.json()) as { status?: string; notes?: string };
  const districtId = new ObjectId(session.user.districtId);
  const db = await getDb();
  const existing = await db.collection<GpsChatFlagDoc>(COL.gpsChatFlags).findOne({
    _id: fid,
    districtId,
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  await db.collection(COL.gpsChatFlags).updateOne(
    { _id: fid, districtId },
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
