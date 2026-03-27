import type { Db } from "mongodb";
import { ObjectId } from "mongodb";
import { COL } from "@/lib/db/collections";

export type SchoolAnalyticsPayload = {
  users: number;
  teachers: number;
  students: number;
  spaces: number;
  spaceConversations: number;
  spaceMessagesTotal: number;
  safetyAlerts: number;
  safetyAlertsOpen: number;
  gpsConversations: number;
  gpsMessagesTotal: number;
  gpsFlagsUnreviewed: number;
};

export async function getSchoolAnalyticsPayload(
  db: Db,
  schoolId: ObjectId
): Promise<SchoolAnalyticsPayload> {
  const [
    users,
    teachers,
    students,
    spaces,
    spaceConversations,
    safetyAlerts,
    safetyAlertsOpen,
    gpsConversations,
    spaceMsg,
    gpsMsg,
    gpsFlagsUnreviewed,
  ] = await Promise.all([
    db.collection(COL.users).countDocuments({ schoolId }),
    db.collection(COL.users).countDocuments({
      schoolId,
      role: { $in: ["teacher", "school_admin"] },
    }),
    db.collection(COL.users).countDocuments({ schoolId, role: "student" }),
    db.collection(COL.spaces).countDocuments({ schoolId }),
    db.collection(COL.conversations).countDocuments({ schoolId }),
    db.collection(COL.safetyAlerts).countDocuments({ schoolId }),
    db.collection(COL.safetyAlerts).countDocuments({
      schoolId,
      status: { $in: ["unreviewed", "in-progress"] },
    }),
    db.collection(COL.gpsChatConversations).countDocuments({ schoolId }),
    db
      .collection(COL.conversations)
      .aggregate<{ total: number }>([
        { $match: { schoolId } },
        { $group: { _id: null as unknown as null, total: { $sum: "$totalMessages" } } },
      ])
      .toArray(),
    db
      .collection(COL.gpsChatConversations)
      .aggregate<{ total: number }>([
        { $match: { schoolId } },
        { $group: { _id: null as unknown as null, total: { $sum: "$totalMessages" } } },
      ])
      .toArray(),
    db.collection(COL.gpsChatFlags).countDocuments({
      schoolId,
      status: "unreviewed",
    }),
  ]);

  return {
    users,
    teachers,
    students,
    spaces,
    spaceConversations,
    spaceMessagesTotal: spaceMsg[0]?.total ?? 0,
    safetyAlerts,
    safetyAlertsOpen,
    gpsConversations,
    gpsMessagesTotal: gpsMsg[0]?.total ?? 0,
    gpsFlagsUnreviewed,
  };
}
