import type { Db } from "mongodb";
import { COL } from "./collections";

/** Call once on app startup or via migration script. */
export async function ensureIndexes(db: Db) {
  await db.collection(COL.users).createIndexes([
    { key: { email: 1 }, unique: true },
    { key: { googleId: 1 }, unique: true, sparse: true },
    { key: { schoolId: 1, role: 1 } },
    { key: { districtId: 1 } },
  ]);
  await db.collection(COL.schools).createIndexes([
    { key: { districtId: 1 } },
  ]);
  await db.collection(COL.classes).createIndexes([
    { key: { schoolId: 1, teacherId: 1 } },
    { key: { teacherId: 1, updatedAt: -1 } },
  ]);
  await db.collection(COL.spaces).createIndexes([
    { key: { schoolId: 1, createdBy: 1 } },
    { key: { joinCode: 1 }, unique: true, sparse: true },
  ]);
  await db.collection(COL.conversations).createIndexes([
    { key: { spaceId: 1, studentId: 1 } },
    { key: { schoolId: 1, studentId: 1 } },
    { key: { teacherId: 1 } },
  ]);
  await db.collection(COL.lessons).createIndexes([
    { key: { teacherId: 1, schoolId: 1 } },
  ]);
  await db.collection(COL.assessments).createIndexes([
    { key: { teacherId: 1 } },
  ]);
  await db.collection(COL.safetyAlerts).createIndexes([
    { key: { schoolId: 1, status: 1 } },
    { key: { studentId: 1 } },
  ]);
  await db.collection(COL.auditLogs).createIndexes([
    { key: { performedBy: 1, timestamp: -1 } },
    { key: { targetUserId: 1, timestamp: -1 } },
    { key: { timestamp: -1 } },
  ]);
  await db.collection(COL.gpsChatConversations).createIndexes([
    { key: { userId: 1, lastMessageAt: -1 } },
    { key: { schoolId: 1 } },
    { key: { title: "text", "messages.content": "text" } },
  ]);
  await db.collection(COL.gpsChatFlags).createIndexes([
    { key: { studentId: 1, status: 1 } },
    { key: { schoolId: 1 } },
  ]);
  await db.collection(COL.gpsChatRestrictions).createIndexes([
    { key: { studentId: 1, isActive: 1 } },
  ]);
}
