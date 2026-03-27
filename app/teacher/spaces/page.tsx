import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { ObjectId } from "mongodb";
import type { SpaceDoc } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function TeacherSpacesPage() {
  const session = await getSession();
  if (!session?.user?.id) return null;
  const db = await getDb();
  const uid = new ObjectId(session.user.id);
  const spaces = await db
    .collection<SpaceDoc>(COL.spaces)
    .find({ createdBy: uid })
    .sort({ updatedAt: -1 })
    .toArray();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Spaces</h1>
        <Button asChild>
          <Link href="/teacher/spaces/new">New Space</Link>
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {spaces.map((s) => (
          <Card key={s._id.toHexString()}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">{s.title}</CardTitle>
              <Button asChild variant="outline" size="sm">
                <Link href={`/teacher/spaces/${s._id.toHexString()}`}>Manage</Link>
              </Button>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Code: <strong>{s.joinCode}</strong> · {s.assignedStudents.length} students
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
