import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { AppShell } from "@/components/app-shell";

export default async function DistrictLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "district_admin") redirect("/");

  return (
    <AppShell
      title="District"
      role="district_admin"
      userName={session.user.name}
      nav={[
        { href: "/district/overview", label: "Overview" },
        { href: "/district/accounts", label: "Accounts" },
        { href: "/district/schools", label: "Schools" },
        { href: "/district/flags", label: "GPS flags" },
        { href: "/district/compliance", label: "Compliance" },
        { href: "/district/reports", label: "Reports" },
        { href: "/chat", label: "GPS Chat" },
      ]}
    >
      {children}
    </AppShell>
  );
}
