import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { AppShell } from "@/components/app-shell";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "student") redirect("/");

  let flagGps = false;
  try {
    const db = await getDb();
    const n = await db.collection(COL.gpsChatFlags).countDocuments({
      studentId: new ObjectId(session.user.id),
      status: "unreviewed",
    });
    flagGps = n > 0;
  } catch {
    /* ignore */
  }

  return (
    <AppShell
      title="Student"
      role="student"
      userName={session.user.name}
      flagGps={flagGps}
      nav={[
        { href: "/chat", label: "GPS Chat" },
        { href: "/student/spaces", label: "My Spaces" },
      ]}
    >
      {children}
    </AppShell>
  );
}
