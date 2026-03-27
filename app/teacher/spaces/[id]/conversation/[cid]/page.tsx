import { notFound, redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import type { ConversationDoc, SpaceDoc } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function ConversationViewPage({
  params,
}: {
  params: Promise<{ id: string; cid: string }>;
}) {
  const { id, cid } = await params;
  const session = await getSession();
  if (!session?.user?.id) redirect("/login");
  let spaceOid: ObjectId;
  let convOid: ObjectId;
  try {
    spaceOid = new ObjectId(id);
    convOid = new ObjectId(cid);
  } catch {
    notFound();
  }
  const db = await getDb();
  const space = await db.collection<SpaceDoc>(COL.spaces).findOne({ _id: spaceOid });
  if (!space || !space.createdBy.equals(new ObjectId(session.user.id))) {
    notFound();
  }
  const conv = await db
    .collection<ConversationDoc>(COL.conversations)
    .findOne({ _id: convOid, spaceId: spaceOid });
  if (!conv) notFound();

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Conversation</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Transcript</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {conv.messages.map((m, i) => (
            <div
              key={i}
              className={
                m.role === "user"
                  ? "ml-8 rounded bg-primary/10 p-2 text-right"
                  : "mr-8 rounded bg-muted p-2"
              }
            >
              {m.content}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
