import Link from "next/link";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { getSession } from "@/lib/auth/session";
import { ObjectId } from "mongodb";
import type { UserDoc } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { getTeacherAssignedStudentIds } from "@/lib/teacher-student-access";

export default async function TeacherStudentsPage() {
  const session = await getSession();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "teacher") {
    if (session.user.role === "school_admin") redirect("/admin/students");
    redirect("/");
  }
  const db = await getDb();
  const schoolId = new ObjectId(session.user.schoolId);
  const teacherId = new ObjectId(session.user.id);
  const assignedIds = await getTeacherAssignedStudentIds(db, teacherId, schoolId);
  const list =
    assignedIds.length === 0
      ? []
      : await db
          .collection<UserDoc>(COL.users)
          .find({
            _id: { $in: assignedIds },
            schoolId,
            role: "student",
          })
          .sort({ name: 1 })
          .toArray();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">My students</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Only students in your <strong>Classes</strong> rosters or assigned to{" "}
            <strong>Spaces</strong> you created. Open a profile to see full GPS Chat and
            Space history.
          </p>
        </div>
        <Button asChild variant="secondary">
          <Link href="/teacher/classes">Manage classes</Link>
        </Button>
      </div>
      {list.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          <p>No students assigned yet.</p>
          <p className="mt-2">
            Add students to a{" "}
            <Link href="/teacher/classes" className="text-primary underline">
              class roster
            </Link>{" "}
            or assign them to your{" "}
            <Link href="/teacher/spaces" className="text-primary underline">
              Spaces
            </Link>
            .
          </p>
        </div>
      ) : (
        <ul className="divide-y rounded-lg border text-sm shadow-sm">
          {list.map((s) => (
            <li
              key={s._id.toHexString()}
              className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium">{s.name}</p>
                <p className="text-muted-foreground">{s.email}</p>
                <p className="text-xs text-muted-foreground">
                  Grade {s.grade ?? "—"}
                </p>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link href={`/teacher/students/${s._id.toHexString()}`}>
                  View profile
                </Link>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
