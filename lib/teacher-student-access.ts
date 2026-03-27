import type { Db } from "mongodb";
import { ObjectId } from "mongodb";
import { COL } from "@/lib/db/collections";

function uniqueObjectIds(ids: ObjectId[]): ObjectId[] {
  const seen = new Set<string>();
  const out: ObjectId[] = [];
  for (const id of ids) {
    const k = id.toHexString();
    if (!seen.has(k)) {
      seen.add(k);
      out.push(id);
    }
  }
  return out;
}

/** Students assigned via Spaces this teacher owns and/or Class rosters. */
export async function getTeacherAssignedStudentIds(
  db: Db,
  teacherId: ObjectId,
  schoolId: ObjectId
): Promise<ObjectId[]> {
  const fromSpaces = await db
    .collection(COL.spaces)
    .distinct("assignedStudents", { schoolId, createdBy: teacherId });

  const classes = await db
    .collection(COL.classes)
    .find({ schoolId, teacherId })
    .project<{ studentIds: ObjectId[] }>({ studentIds: 1 })
    .toArray();

  const fromClasses = classes.flatMap((c) => c.studentIds ?? []);

  const merged = [...(fromSpaces as ObjectId[]), ...fromClasses];
  return uniqueObjectIds(merged);
}

export async function teacherCanViewStudent(
  db: Db,
  teacherId: ObjectId,
  schoolId: ObjectId,
  studentId: ObjectId
): Promise<boolean> {
  const allowed = await getTeacherAssignedStudentIds(db, teacherId, schoolId);
  return allowed.some((id) => id.equals(studentId));
}
