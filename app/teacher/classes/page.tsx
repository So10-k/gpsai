import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import type { ClassDoc, UserDoc } from "@/lib/types";
import { TeacherClassesManager } from "@/components/teacher-classes-manager";

export default async function TeacherClassesPage() {
  const session = await getSession();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "teacher") {
    if (session.user.role === "school_admin") redirect("/admin/students");
    redirect("/");
  }
  const db = await getDb();
  const schoolId = new ObjectId(session.user.schoolId);
  const teacherId = new ObjectId(session.user.id);

  const [classes, students] = await Promise.all([
    db
      .collection<ClassDoc>(COL.classes)
      .find({ schoolId, teacherId })
      .sort({ updatedAt: -1 })
      .toArray(),
    db
      .collection<UserDoc>(COL.users)
      .find({ schoolId, role: "student" })
      .sort({ name: 1 })
      .toArray(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Classes</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Build rosters so the right students appear under{" "}
          <strong>Students</strong>. Students in your Spaces are included automatically;
          classes add named groups without requiring a Space.
        </p>
      </div>
      <TeacherClassesManager
        initialClasses={classes.map((c) => ({
          id: c._id.toHexString(),
          name: c.name,
          description: c.description ?? "",
          studentIds: c.studentIds.map((x) => x.toHexString()),
          updatedAt: c.updatedAt.toISOString(),
        }))}
        schoolStudents={students.map((s) => ({
          id: s._id.toHexString(),
          name: s.name,
          email: s.email,
          grade: s.grade,
        }))}
      />
    </div>
  );
}
