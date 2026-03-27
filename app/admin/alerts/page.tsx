import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { ObjectId } from "mongodb";
import type { GpsChatFlagDoc, SafetyAlertDoc } from "@/lib/types";
import { SafetyAlertsQueue } from "@/components/safety-alerts-queue";
import { GpsFlagsQueue } from "@/components/gps-flags-queue";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default async function AdminAlertsPage() {
  const session = await getSession();
  const schoolId = new ObjectId(session!.user.schoolId);
  const db = await getDb();

  const [alerts, flags] = await Promise.all([
    db
      .collection<SafetyAlertDoc>(COL.safetyAlerts)
      .find({ schoolId })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray(),
    db
      .collection<GpsChatFlagDoc>(COL.gpsChatFlags)
      .find({ schoolId })
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray(),
  ]);

  const serializedAlerts = alerts.map((a) => ({
    id: a._id.toHexString(),
    studentId: a.studentId.toHexString(),
    severity: a.severity,
    type: a.type,
    triggerMessage: a.triggerMessage,
    status: a.status,
    createdAt: a.createdAt.toISOString(),
    notes: a.notes,
  }));

  const serializedFlags = flags.map((f) => ({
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
        <h1 className="text-2xl font-semibold tracking-tight">Alerts & flags</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Safety alerts come from Space chats. GPS Chat flags come from the supervised
          assistant. Expand any row to review content, document notes, and close the
          loop.
        </p>
      </div>
      <Tabs defaultValue="safety" className="w-full">
        <TabsList>
          <TabsTrigger value="safety">Safety alerts</TabsTrigger>
          <TabsTrigger value="gps">GPS Chat flags</TabsTrigger>
        </TabsList>
        <TabsContent value="safety" className="mt-4">
          <SafetyAlertsQueue
            alerts={serializedAlerts}
            studentProfileHref="/admin/students/"
          />
        </TabsContent>
        <TabsContent value="gps" className="mt-4">
          <GpsFlagsQueue
            flags={serializedFlags}
            variant="admin"
            studentProfileHref="/admin/students/"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
