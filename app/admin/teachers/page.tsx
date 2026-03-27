import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getSession } from "@/lib/auth/session";
import { ObjectId } from "mongodb";
import type { UserDoc } from "@/lib/types";

export default async function AdminTeachersPage() {
  const session = await getSession();
  const db = await getDb();
  const sid = new ObjectId(session!.user.schoolId);
  const list = await db
    .collection<UserDoc>(COL.users)
    .find({ schoolId: sid, role: { $in: ["teacher", "school_admin"] } })
    .toArray();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Teachers</h1>
      <ul className="divide-y rounded-md border">
        {list.map((u) => (
          <li key={u._id.toHexString()} className="p-3 text-sm">
            {u.name} — {u.email}
          </li>
        ))}
      </ul>
    </div>
  );
}
