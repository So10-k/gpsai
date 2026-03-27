import type { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import type { AuditLogDoc } from "@/lib/types";

export async function writeAuditLog(entry: {
  action: string;
  performedBy: ObjectId;
  targetUserId?: ObjectId;
  resourceType: string;
  resourceId?: ObjectId;
  ipAddress?: string;
  userAgent?: string;
  details?: Record<string, unknown>;
}) {
  const db = await getDb();
  const doc: Omit<AuditLogDoc, "_id"> = {
    action: entry.action,
    performedBy: entry.performedBy,
    targetUserId: entry.targetUserId,
    resourceType: entry.resourceType,
    resourceId: entry.resourceId,
    ipAddress: entry.ipAddress,
    userAgent: entry.userAgent,
    timestamp: new Date(),
    details: entry.details,
  };
  await db.collection(COL.auditLogs).insertOne(doc);
}
