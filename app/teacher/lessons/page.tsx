import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getSession } from "@/lib/auth/session";
import { ObjectId } from "mongodb";
import type { LessonDoc } from "@/lib/types";

export default async function TeacherLessonsPage() {
  const session = await getSession();
  const db = await getDb();
  const list = await db
    .collection<LessonDoc>(COL.lessons)
    .find({ teacherId: new ObjectId(session!.user.id) })
    .sort({ updatedAt: -1 })
    .toArray();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Lesson plans</h1>
      <ul className="text-sm">
        {list.map((l) => (
          <li key={l._id.toHexString()} className="border-b py-2">
            {l.title}
          </li>
        ))}
      </ul>
    </div>
  );
}
