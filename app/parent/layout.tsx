import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { AppShell } from "@/components/app-shell";

export default async function ParentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "parent") redirect("/");

  return (
    <AppShell
      title="Parent"
      role="parent"
      userName={session.user.name}
      nav={[{ href: "/parent", label: "Summary" }]}
    >
      {children}
    </AppShell>
  );
}
