import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getSession } from "@/lib/auth/session";
import { ObjectId } from "mongodb";
import type { AssessmentDoc } from "@/lib/types";

export default async function TeacherAssessmentsPage() {
  const session = await getSession();
  const db = await getDb();
  const list = await db
    .collection<AssessmentDoc>(COL.assessments)
    .find({ teacherId: new ObjectId(session!.user.id) })
    .sort({ createdAt: -1 })
    .toArray();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Assessments</h1>
      <ul className="text-sm">
        {list.map((a) => (
          <li key={a._id.toHexString()} className="border-b py-2">
            {a.title} ({a.type})
          </li>
        ))}
      </ul>
    </div>
  );
}
