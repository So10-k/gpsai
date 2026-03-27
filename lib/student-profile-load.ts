import type { Db } from "mongodb";
import { ObjectId } from "mongodb";
import { COL } from "@/lib/db/collections";
import type {
  ConversationDoc,
  GpsChatConversationDoc,
  GpsChatFlagDoc,
  SpaceDoc,
  UserDoc,
} from "@/lib/types";
import { teacherCanViewStudent } from "@/lib/teacher-student-access";

export type StudentProfileSpaceRow = Pick<
  SpaceDoc,
  "_id" | "title" | "joinCode" | "createdBy"
>;

export type StudentProfileBundle = {
  user: UserDoc;
  gpsConversations: GpsChatConversationDoc[];
  flags: GpsChatFlagDoc[];
  spaces: StudentProfileSpaceRow[];
  spaceConversations: ConversationDoc[];
};

export async function loadStudentProfileForTeacher(
  db: Db,
  studentId: ObjectId,
  teacherId: ObjectId,
  schoolId: ObjectId
): Promise<StudentProfileBundle | null> {
  const ok = await teacherCanViewStudent(db, teacherId, schoolId, studentId);
  if (!ok) return null;

  const user = await db.collection<UserDoc>(COL.users).findOne({
    _id: studentId,
    schoolId,
    role: "student",
  });
  if (!user) return null;

  const [gpsConversations, flags, teacherSpaceDocs, spaceConversations] =
    await Promise.all([
      db
        .collection<GpsChatConversationDoc>(COL.gpsChatConversations)
        .find({ userId: studentId })
        .sort({ lastMessageAt: -1 })
        .toArray(),
      db
        .collection<GpsChatFlagDoc>(COL.gpsChatFlags)
        .find({ studentId })
        .sort({ createdAt: -1 })
        .toArray(),
      db
        .collection<SpaceDoc>(COL.spaces)
        .find({
          schoolId,
          createdBy: teacherId,
          assignedStudents: studentId,
        })
        .project<StudentProfileSpaceRow>({ _id: 1, title: 1, joinCode: 1, createdBy: 1 })
        .toArray(),
      db
        .collection<ConversationDoc>(COL.conversations)
        .find({
          studentId,
          teacherId,
        })
        .sort({ sessionStart: -1 })
        .toArray(),
    ]);

  const allowedSpaceIds = new Set(
    teacherSpaceDocs.map((s) => s._id.toHexString())
  );
  const filteredConvs = spaceConversations.filter((c) =>
    allowedSpaceIds.has(c.spaceId.toHexString())
  );

  return {
    user,
    gpsConversations,
    flags,
    spaces: teacherSpaceDocs,
    spaceConversations: filteredConvs,
  };
}

export async function loadStudentProfileForSchoolAdmin(
  db: Db,
  studentId: ObjectId,
  schoolId: ObjectId
): Promise<StudentProfileBundle | null> {
  const user = await db.collection<UserDoc>(COL.users).findOne({
    _id: studentId,
    schoolId,
    role: "student",
  });
  if (!user) return null;

  const [gpsConversations, flags, spaceDocs, spaceConversations] =
    await Promise.all([
      db
        .collection<GpsChatConversationDoc>(COL.gpsChatConversations)
        .find({ userId: studentId })
        .sort({ lastMessageAt: -1 })
        .toArray(),
      db
        .collection<GpsChatFlagDoc>(COL.gpsChatFlags)
        .find({ studentId })
        .sort({ createdAt: -1 })
        .toArray(),
      db
        .collection<SpaceDoc>(COL.spaces)
        .find({ schoolId, assignedStudents: studentId })
        .project<StudentProfileSpaceRow>({ _id: 1, title: 1, joinCode: 1, createdBy: 1 })
        .toArray(),
      db
        .collection<ConversationDoc>(COL.conversations)
        .find({ studentId, schoolId })
        .sort({ sessionStart: -1 })
        .toArray(),
    ]);

  return {
    user,
    gpsConversations,
    flags,
    spaces: spaceDocs,
    spaceConversations,
  };
}

export async function loadStudentProfileForDistrict(
  db: Db,
  studentId: ObjectId,
  districtId: ObjectId
): Promise<StudentProfileBundle | null> {
  const user = await db.collection<UserDoc>(COL.users).findOne({
    _id: studentId,
    districtId,
    role: "student",
  });
  if (!user) return null;

  const schools = await db
    .collection(COL.schools)
    .find({ districtId })
    .project<{ _id: ObjectId }>({ _id: 1 })
    .toArray();
  const schoolIds = schools.map((s) => s._id);

  const [gpsConversations, flags, spaceDocs, spaceConversations] =
    await Promise.all([
      db
        .collection<GpsChatConversationDoc>(COL.gpsChatConversations)
        .find({ userId: studentId })
        .sort({ lastMessageAt: -1 })
        .toArray(),
      db
        .collection<GpsChatFlagDoc>(COL.gpsChatFlags)
        .find({ studentId })
        .sort({ createdAt: -1 })
        .toArray(),
      db
        .collection<SpaceDoc>(COL.spaces)
        .find({ schoolId: { $in: schoolIds }, assignedStudents: studentId })
        .project<StudentProfileSpaceRow>({ _id: 1, title: 1, joinCode: 1, createdBy: 1 })
        .toArray(),
      db
        .collection<ConversationDoc>(COL.conversations)
        .find({ studentId, schoolId: { $in: schoolIds } })
        .sort({ sessionStart: -1 })
        .toArray(),
    ]);

  return {
    user,
    gpsConversations,
    flags,
    spaces: spaceDocs,
    spaceConversations,
  };
}
