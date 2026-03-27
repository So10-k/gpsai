import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { AppShell } from "@/components/app-shell";
import { isTeacherLike } from "@/lib/auth/rbac";

export default async function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.user?.id) redirect("/login");
  if (!isTeacherLike(session.user.role)) redirect("/");

  return (
    <AppShell
      title="Teacher"
      role={session.user.role}
      userName={session.user.name}
      nav={[
        { href: "/teacher/dashboard", label: "Dashboard" },
        { href: "/teacher/spaces", label: "Spaces" },
        { href: "/teacher/assistant", label: "Assistant" },
        { href: "/chat", label: "GPS Chat" },
        { href: "/teacher/lessons", label: "Lessons" },
        { href: "/teacher/assessments", label: "Assessments" },
        { href: "/teacher/classes", label: "Classes" },
        { href: "/teacher/students", label: "Students" },
        { href: "/teacher/reports", label: "Reports" },
        { href: "/teacher/safety", label: "Safety" },
      ]}
    >
      {children}
    </AppShell>
  );
}
