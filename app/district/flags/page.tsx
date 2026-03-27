import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getSession } from "@/lib/auth/session";
import { ObjectId } from "mongodb";
import type { GpsChatFlagDoc } from "@/lib/types";
import { GpsFlagsQueue } from "@/components/gps-flags-queue";

export default async function DistrictFlagsPage() {
  const session = await getSession();
  const db = await getDb();
  const flags = await db
    .collection<GpsChatFlagDoc>(COL.gpsChatFlags)
    .find({ districtId: new ObjectId(session!.user.districtId) })
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray();

  const serialized = flags.map((f) => ({
    id: f._id.toHexString(),
    studentId: f.studentId.toHexString(),
    conversationId: f.conversationId.toHexString(),
    type: f.type,
    severity: f.severity,
    status: f.status,
    triggerContent: f.triggerContent,
    createdAt: f.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          District GPS Chat flags
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Review model- or policy-triggered flags across your schools. Expand a row for
          full context, add notes, and mark reviewed or dismissed.
        </p>
      </div>
      <GpsFlagsQueue
        flags={serialized}
        variant="district"
        studentProfileHref="/district/students/"
      />
    </div>
  );
}
