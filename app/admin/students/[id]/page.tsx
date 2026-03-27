import { notFound } from "next/navigation";
import { ObjectId } from "mongodb";
import { headers } from "next/headers";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { loadStudentProfileForSchoolAdmin } from "@/lib/student-profile-load";
import { writeAuditLog } from "@/lib/audit";
import { StudentProfileFull } from "@/components/student-profile-full";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function AdminStudentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  let oid: ObjectId;
  try {
    oid = new ObjectId(id);
  } catch {
    notFound();
  }
  const schoolId = new ObjectId(session!.user.schoolId);
  const db = await getDb();
  const bundle = await loadStudentProfileForSchoolAdmin(db, oid, schoolId);
  if (!bundle) notFound();

  const h = headers();
  await writeAuditLog({
    action: "School admin student profile (GPS + Spaces)",
    performedBy: new ObjectId(session!.user.id),
    targetUserId: oid,
    resourceType: "student_profile",
    ipAddress: h.get("x-forwarded-for") ?? undefined,
    userAgent: h.get("user-agent") ?? undefined,
  });

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" className="h-8 px-2" asChild>
        <Link href="/admin/students">← Back to students</Link>
      </Button>
      <StudentProfileFull
        user={bundle.user}
        gpsConversations={bundle.gpsConversations}
        flags={bundle.flags}
        spaces={bundle.spaces}
        spaceConversations={bundle.spaceConversations}
        variant="admin"
      />
    </div>
  );
}
