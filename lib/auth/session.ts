import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/options";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import type { UserDoc } from "@/lib/types";

export async function getSession() {
  return getServerSession(authOptions);
}

export async function requireSession() {
  const session = await getSession();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function getUserDoc(): Promise<UserDoc | null> {
  const session = await getSession();
  if (!session?.user?.id) return null;
  const db = await getDb();
  return db.collection<UserDoc>(COL.users).findOne({
    _id: new ObjectId(session.user.id),
  });
}
