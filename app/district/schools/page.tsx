import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getSession } from "@/lib/auth/session";
import { ObjectId } from "mongodb";
import type { SchoolDoc } from "@/lib/types";

export default async function DistrictSchoolsPage() {
  const session = await getSession();
  const db = await getDb();
  const list = await db
    .collection<SchoolDoc>(COL.schools)
    .find({ districtId: new ObjectId(session!.user.districtId) })
    .toArray();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Schools</h1>
      <ul className="divide-y rounded-md border">
        {list.map((s) => (
          <li key={s._id.toHexString()} className="p-3 text-sm">
            {s.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
