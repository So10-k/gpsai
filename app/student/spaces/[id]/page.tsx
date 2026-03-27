import { notFound, redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { getSession, getUserDoc } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import type { SpaceDoc } from "@/lib/types";
import { SpaceChat } from "@/components/space-chat";
import { isCoppaBlocked, needsCoppaConsent } from "@/lib/coppa";
export default async function StudentSpacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user?.id) redirect("/login");
  let oid: ObjectId;
  try {
    oid = new ObjectId(id);
  } catch {
    notFound();
  }
  const db = await getDb();
  const space = await db.collection<SpaceDoc>(COL.spaces).findOne({
    _id: oid,
    isActive: true,
  });
  if (!space) notFound();
  const uid = new ObjectId(session.user.id);
  if (!space.assignedStudents.some((x) => x.equals(uid))) notFound();

  const user = await getUserDoc();
  if (user && isCoppaBlocked({ ...user, role: user.role })) {
    return (
      <div className="rounded-lg border border-amber-500/50 bg-amber-50 p-4 text-sm dark:bg-amber-950/30">
        Your account needs verified parental consent (COPPA) before using GPS AI.
        {needsCoppaConsent(user.grade) ? " Please ask your parent/guardian to complete consent with the school." : null}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">{space.title}</h1>
        <p className="text-sm text-muted-foreground">{space.subjectArea}</p>
      </div>
      <SpaceChat spaceId={id} />
    </div>
  );
}
