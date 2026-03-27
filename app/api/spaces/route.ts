import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getSession } from "@/lib/auth/session";
import { isTeacherLike } from "@/lib/auth/rbac";
import type { SpaceDoc } from "@/lib/types";
import { defaultSpaceSettings } from "@/lib/default-space-settings";
import { generateJoinCode, joinUrlForSpace, makeQrDataUrl } from "@/lib/space-utils";
import {
  getJsonBody,
  rejectIfMustChangePassword,
  requireUser,
  withRateLimit,
} from "@/lib/api-helpers";

export async function GET() {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const block = rejectIfMustChangePassword(session);
  if (block) return block;
  const db = await getDb();
  const uid = new ObjectId(session.user.id);
  const sid = new ObjectId(session.user.schoolId);

  if (isTeacherLike(session.user.role)) {
    const spaces = await db
      .collection<SpaceDoc>(COL.spaces)
      .find({ createdBy: uid, schoolId: sid })
      .sort({ updatedAt: -1 })
      .toArray();
    return NextResponse.json({
      spaces: spaces.map((s) => ({
        ...s,
        _id: s._id.toHexString(),
        createdBy: s.createdBy.toHexString(),
        schoolId: s.schoolId.toHexString(),
        assignedStudents: s.assignedStudents.map((x) => x.toHexString()),
      })),
    });
  }

  if (session.user.role === "student") {
    const spaces = await db
      .collection<SpaceDoc>(COL.spaces)
      .find({
        schoolId: sid,
        isActive: true,
        assignedStudents: uid,
      })
      .sort({ updatedAt: -1 })
      .toArray();
    return NextResponse.json({
      spaces: spaces.map((s) => ({
        ...s,
        _id: s._id.toHexString(),
        createdBy: s.createdBy.toHexString(),
        schoolId: s.schoolId.toHexString(),
        assignedStudents: s.assignedStudents.map((x) => x.toHexString()),
      })),
    });
  }

  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function POST(req: Request) {
  const u = await requireUser();
  if ("error" in u) return u.error;
  const { session } = u;
  if (!isTeacherLike(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const rl = withRateLimit(session, "spaces_post");
  if (rl) return rl;

  const body = await getJsonBody<{
    title: string;
    description?: string;
    systemPrompt: string;
    subjectArea?: string;
    gradeLevel?: string;
    type?: SpaceDoc["type"];
    settings?: Partial<typeof defaultSpaceSettings>;
    assignedStudents?: string[];
  }>(req);

  const db = await getDb();
  let joinCode = generateJoinCode();
  for (let i = 0; i < 8; i++) {
    const exists = await db.collection(COL.spaces).findOne({ joinCode });
    if (!exists) break;
    joinCode = generateJoinCode();
  }

  const now = new Date();
  const schoolId = new ObjectId(session.user.schoolId);
  const doc: Omit<SpaceDoc, "_id" | "qrCodeUrl"> & { qrCodeUrl?: string } = {
    title: body.title?.slice(0, 200) || "Untitled space",
    description: (body.description || "").slice(0, 2000),
    createdBy: new ObjectId(session.user.id),
    schoolId,
    systemPrompt: (body.systemPrompt || "").slice(0, 12000),
    subjectArea: body.subjectArea || "General",
    gradeLevel: body.gradeLevel || "K-12",
    type: body.type || "tutor",
    settings: { ...defaultSpaceSettings, ...body.settings },
    assignedStudents: (body.assignedStudents || [])
      .filter(Boolean)
      .map((id) => new ObjectId(id)),
    joinCode,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };

  const ins = await db.collection(COL.spaces).insertOne(doc);
  const id = ins.insertedId;
  const url = joinUrlForSpace(id.toHexString(), joinCode);
  const qrCodeUrl = await makeQrDataUrl(url);
  await db.collection(COL.spaces).updateOne(
    { _id: id },
    { $set: { qrCodeUrl } }
  );

  return NextResponse.json({
    space: {
      ...doc,
      _id: id.toHexString(),
      createdBy: doc.createdBy.toHexString(),
      schoolId: doc.schoolId.toHexString(),
      assignedStudents: doc.assignedStudents.map((x) => x.toHexString()),
      qrCodeUrl,
    },
  });
}
