import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { ObjectId } from "mongodb";
import type { SafetyAlertDoc } from "@/lib/types";
import { SafetyAlertsQueue } from "@/components/safety-alerts-queue";

export default async function TeacherSafetyPage() {
  const session = await getSession();
  const db = await getDb();
  const alerts = await db
    .collection<SafetyAlertDoc>(COL.safetyAlerts)
    .find({
      schoolId: new ObjectId(session!.user.schoolId),
      status: { $in: ["unreviewed", "in-progress", "escalated"] },
    })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();

  const serialized = alerts.map((a) => ({
    id: a._id.toHexString(),
    studentId: a.studentId.toHexString(),
    severity: a.severity,
    type: a.type,
    triggerMessage: a.triggerMessage,
    status: a.status,
    createdAt: a.createdAt.toISOString(),
    notes: a.notes,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Safety</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Alerts from Space conversations when risk signals are elevated. Expand a row
          to read the full message, add notes, and mark status. Link to a student profile
          when you need GPS Chat or Space history.
        </p>
      </div>
      <SafetyAlertsQueue
        alerts={serialized}
        studentProfileHref="/teacher/students/"
      />
    </div>
  );
}
