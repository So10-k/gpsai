import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { ObjectId } from "mongodb";
import type { SpaceDoc } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function StudentSpacesPage() {
  const session = await getSession();
  if (!session?.user?.id) return null;
  const db = await getDb();
  const uid = new ObjectId(session.user.id);
  const sid = new ObjectId(session.user.schoolId);
  const spaces = await db
    .collection<SpaceDoc>(COL.spaces)
    .find({ schoolId: sid, isActive: true, assignedStudents: uid })
    .sort({ updatedAt: -1 })
    .toArray();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Spaces</h1>
        <Button asChild variant="outline" size="sm">
          <Link href="/student/spaces/join">Join with code</Link>
        </Button>
      </div>
      <div className="grid gap-4">
        {spaces.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No spaces yet</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Your teacher will assign you, or join with a code from your teacher.
              </p>
            </CardContent>
          </Card>
        ) : (
          spaces.map((s) => (
            <Card key={s._id.toHexString()}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-lg">{s.title}</CardTitle>
                <Button asChild size="sm">
                  <Link href={`/student/spaces/${s._id.toHexString()}`}>Open</Link>
                </Button>
              </CardHeader>
              {s.description ? (
                <CardContent>
                  <p className="text-sm text-muted-foreground">{s.description}</p>
                </CardContent>
              ) : null}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
