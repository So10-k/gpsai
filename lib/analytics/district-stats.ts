import type { Db } from "mongodb";
import { ObjectId } from "mongodb";
import { COL } from "@/lib/db/collections";

export type DistrictAnalyticsPayload = {
  schools: number;
  users: number;
  students: number;
  staff: number;
  gpsConversations: number;
  gpsMessagesTotal: number;
  gpsFlagsUnreviewed: number;
  safetyAlertsOpen: number;
};

export async function getDistrictAnalyticsPayload(
  db: Db,
  districtId: ObjectId
): Promise<DistrictAnalyticsPayload> {
  const [
    schools,
    users,
    students,
    staff,
    gpsConversations,
    gpsMsg,
    gpsFlagsUnreviewed,
    safetyAlertsOpen,
  ] = await Promise.all([
    db.collection(COL.schools).countDocuments({ districtId }),
    db.collection(COL.users).countDocuments({ districtId }),
    db.collection(COL.users).countDocuments({ districtId, role: "student" }),
    db
      .collection(COL.users)
      .countDocuments({
        districtId,
        role: { $in: ["teacher", "school_admin", "district_admin"] },
      }),
    db.collection(COL.gpsChatConversations).countDocuments({ districtId }),
    db
      .collection(COL.gpsChatConversations)
      .aggregate<{ total: number }>([
        { $match: { districtId } },
        { $group: { _id: null as unknown as null, total: { $sum: "$totalMessages" } } },
      ])
      .toArray(),
    db.collection(COL.gpsChatFlags).countDocuments({
      districtId,
      status: "unreviewed",
    }),
    (async () => {
      const schools = await db
        .collection(COL.schools)
        .find({ districtId })
        .project({ _id: 1 })
        .toArray();
      const ids = schools.map((s) => s._id);
      if (ids.length === 0) return 0;
      return db.collection(COL.safetyAlerts).countDocuments({
        schoolId: { $in: ids },
        status: { $in: ["unreviewed", "in-progress"] },
      });
    })(),
  ]);

  return {
    schools,
    users,
    students,
    staff,
    gpsConversations,
    gpsMessagesTotal: gpsMsg[0]?.total ?? 0,
    gpsFlagsUnreviewed,
    safetyAlertsOpen,
  };
}
