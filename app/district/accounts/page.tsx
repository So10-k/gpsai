import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getSession } from "@/lib/auth/session";
import { ObjectId } from "mongodb";
import type { SchoolDoc } from "@/lib/types";
import { AdminAccountsPanel } from "@/components/admin-accounts-panel";

export default async function DistrictAccountsPage() {
  const session = await getSession();
  const db = await getDb();
  const schools = await db
    .collection<SchoolDoc>(COL.schools)
    .find({ districtId: new ObjectId(session!.user.districtId) })
    .project({ name: 1 })
    .sort({ name: 1 })
    .toArray();

  const options = schools.map((s) => ({
    id: s._id.toHexString(),
    name: s.name,
  }));

  if (options.length === 0) {
    return (
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Accounts</h1>
        <p className="text-sm text-muted-foreground">
          Add at least one school in the database before creating accounts (run{" "}
          <code className="rounded bg-muted px-1">npm run seed</code>).
        </p>
      </div>
    );
  }

  return <AdminAccountsPanel variant="district" schools={options} />;
}
