import type { Db } from "mongodb";
import { ObjectId } from "mongodb";
import { COL } from "@/lib/db/collections";

export type ActivityDay = { date: string; sessions: number; messages: number };

export type TeacherAnalyticsPayload = {
  spaces: number;
  spaceConversations: number;
  spaceMessagesTotal: number;
  lessons: number;
  assessments: number;
  schoolSafetyAlerts: number;
  schoolSafetyAlertsOpen: number;
  schoolGpsConversations: number;
  schoolGpsMessagesTotal: number;
  schoolGpsFlagsUnreviewed: number;
  activityLast7Days: ActivityDay[];
};

function fillLast7Days(series: ActivityDay[]): ActivityDay[] {
  const byDate = new Map(series.map((d) => [d.date, d]));
  const out: ActivityDay[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const row = byDate.get(key);
    out.push(row ?? { date: key, sessions: 0, messages: 0 });
  }
  return out;
}

export async function getTeacherAnalyticsPayload(
  db: Db,
  teacherId: ObjectId,
  schoolId: ObjectId
): Promise<TeacherAnalyticsPayload> {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [
    spaces,
    spaceConversations,
    lessons,
    assessments,
    schoolSafetyAlerts,
    schoolSafetyAlertsOpen,
    schoolGpsConversations,
    spaceMessagesAgg,
    gpsMessagesAgg,
    schoolGpsFlagsUnreviewed,
    activityRaw,
  ] = await Promise.all([
    db.collection(COL.spaces).countDocuments({ createdBy: teacherId }),
    db.collection(COL.conversations).countDocuments({ teacherId }),
    db.collection(COL.lessons).countDocuments({ teacherId }),
    db.collection(COL.assessments).countDocuments({ teacherId }),
    db.collection(COL.safetyAlerts).countDocuments({ schoolId }),
    db.collection(COL.safetyAlerts).countDocuments({
      schoolId,
      status: { $in: ["unreviewed", "in-progress"] },
    }),
    db.collection(COL.gpsChatConversations).countDocuments({ schoolId }),
    db
      .collection(COL.conversations)
      .aggregate<{ total: number }>([
        { $match: { teacherId } },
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
    db
      .collection(COL.conversations)
      .aggregate<{ _id: string; sessions: number; messages: number }>([
        {
          $match: {
            teacherId,
            sessionStart: { $gte: sevenDaysAgo },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$sessionStart" },
            },
            sessions: { $sum: 1 },
            messages: { $sum: "$totalMessages" },
          },
        },
        { $sort: { _id: 1 } },
      ])
      .toArray(),
  ]);

  const series: ActivityDay[] = activityRaw.map((r) => ({
    date: r._id,
    sessions: r.sessions,
    messages: r.messages,
  }));

  return {
    spaces,
    spaceConversations,
    spaceMessagesTotal: spaceMessagesAgg[0]?.total ?? 0,
    lessons,
    assessments,
    schoolSafetyAlerts,
    schoolSafetyAlertsOpen,
    schoolGpsConversations,
    schoolGpsMessagesTotal: gpsMessagesAgg[0]?.total ?? 0,
    schoolGpsFlagsUnreviewed,
    activityLast7Days: fillLast7Days(series),
  };
}
