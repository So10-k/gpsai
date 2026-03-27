import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import type { UserRole } from "@/lib/types";
import { GPS_CHAT_SYSTEM_PROMPT } from "@/lib/safety";

export async function getActiveGpsRestriction(studentId: ObjectId) {
  const db = await getDb();
  return db.collection(COL.gpsChatRestrictions).findOne({
    studentId,
    isActive: true,
    $or: [{ endDate: { $exists: false } }, { endDate: null }, { endDate: { $gt: new Date() } }],
  });
}

export function buildGpsSystemPrompt(role: UserRole): string {
  if (role === "student") {
    return GPS_CHAT_SYSTEM_PROMPT;
  }
  return `${GPS_CHAT_SYSTEM_PROMPT}\n\n(Teacher account: you may discuss broader professional topics; still follow safety and FERPA.)`;
}
