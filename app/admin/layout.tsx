import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { AppShell } from "@/components/app-shell";
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "school_admin") redirect("/");

  return (
    <AppShell
      title="School admin"
      role="school_admin"
      userName={session.user.name}
      nav={[
        { href: "/admin/overview", label: "Overview" },
        { href: "/admin/accounts", label: "Accounts" },
        { href: "/admin/teachers", label: "Teachers" },
        { href: "/admin/students", label: "Students" },
        { href: "/admin/alerts", label: "Alerts" },
        { href: "/admin/reports", label: "Reports" },
        { href: "/chat", label: "GPS Chat" },
      ]}
    >
      {children}
    </AppShell>
  );
}
