import Link from "next/link";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getSession } from "@/lib/auth/session";
import { ObjectId } from "mongodb";
import type { UserDoc } from "@/lib/types";
import { Button } from "@/components/ui/button";

export default async function AdminStudentsPage() {
  const session = await getSession();
  const db = await getDb();
  const sid = new ObjectId(session!.user.schoolId);
  const list = await db
    .collection<UserDoc>(COL.users)
    .find({ schoolId: sid, role: "student" })
    .toArray();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Students</h1>
      <ul className="divide-y rounded-md border">
        {list.map((u) => (
          <li
            key={u._id.toHexString()}
            className="flex items-center justify-between p-3 text-sm"
          >
            <span>
              {u.name} — grade {u.grade ?? "—"}
            </span>
            <Button asChild size="sm" variant="outline">
              <Link href={`/admin/students/${u._id.toHexString()}`}>Profile</Link>
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
