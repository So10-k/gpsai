import { notFound, redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { headers } from "next/headers";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { loadStudentProfileForTeacher } from "@/lib/student-profile-load";
import { writeAuditLog } from "@/lib/audit";
import { StudentProfileFull } from "@/components/student-profile-full";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function TeacherStudentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "teacher") {
    if (session.user.role === "school_admin") redirect("/admin/students");
    redirect("/");
  }
  let oid: ObjectId;
  try {
    oid = new ObjectId(id);
  } catch {
    notFound();
  }
  const db = await getDb();
  const schoolId = new ObjectId(session.user.schoolId);
  const teacherId = new ObjectId(session.user.id);
  const bundle = await loadStudentProfileForTeacher(db, oid, teacherId, schoolId);
  if (!bundle) notFound();

  const h = headers();
  await writeAuditLog({
    action: "Teacher student profile (GPS + Spaces)",
    performedBy: teacherId,
    targetUserId: oid,
    resourceType: "student_profile",
    ipAddress: h.get("x-forwarded-for") ?? undefined,
    userAgent: h.get("user-agent") ?? undefined,
  });

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" className="h-8 px-2" asChild>
        <Link href="/teacher/students">← Back to my students</Link>
      </Button>
      <StudentProfileFull
        user={bundle.user}
        gpsConversations={bundle.gpsConversations}
        flags={bundle.flags}
        spaces={bundle.spaces}
        spaceConversations={bundle.spaceConversations}
        variant="teacher"
      />
    </div>
  );
}
