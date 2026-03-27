import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import Image from "next/image";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import type { ConversationDoc, SpaceDoc, UserDoc } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AssignStudentsForm } from "@/components/assign-students-form";

export default async function TeacherSpaceDetailPage({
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
  const space = await db.collection<SpaceDoc>(COL.spaces).findOne({ _id: oid });
  if (!space || !space.createdBy.equals(new ObjectId(session.user.id))) {
    notFound();
  }
  const convs = await db
    .collection<ConversationDoc>(COL.conversations)
    .find({ spaceId: oid })
    .sort({ sessionStart: -1 })
    .limit(50)
    .toArray();

  const students = await db
    .collection<UserDoc>(COL.users)
    .find({
      schoolId: space.schoolId,
      role: "student",
    })
    .project({ name: 1, email: 1 })
    .limit(300)
    .toArray();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{space.title}</h1>
          <p className="text-sm text-muted-foreground">
            Join code: <strong>{space.joinCode}</strong>
          </p>
        </div>
        {space.qrCodeUrl ? (
          <div className="relative h-32 w-32 overflow-hidden rounded border bg-white p-1">
            <Image
              src={space.qrCodeUrl}
              alt="QR code to join space"
              fill
              className="object-contain"
              unoptimized
            />
          </div>
        ) : null}
      </div>

      <AssignStudentsForm
        spaceId={id}
        assigned={space.assignedStudents.map((x) => x.toHexString())}
        students={students.map((s) => ({
          id: s._id.toHexString(),
          name: s.name,
          email: s.email,
        }))}
      />

      <Card>
        <CardHeader>
          <CardTitle>Recent conversations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {convs.length === 0 ? (
            <p className="text-muted-foreground">No sessions yet.</p>
          ) : (
            convs.map((c) => (
              <div
                key={c._id.toHexString()}
                className="flex items-center justify-between rounded border p-2"
              >
                <span>Student {c.studentId.toHexString().slice(-6)}</span>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/teacher/spaces/${id}/conversation/${c._id.toHexString()}`}>
                    View
                  </Link>
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
