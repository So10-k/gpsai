import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { homeForRole } from "@/lib/redirects";
import { LoginForm } from "@/components/login-form";

export default async function LoginPage() {
  const session = await getSession();
  if (session?.user?.role) {
    redirect(homeForRole(session.user.role));
  }
  return (
    <div
      id="main-content"
      tabIndex={-1}
      className="flex min-h-screen items-center justify-center bg-muted p-4 outline-none"
    >
      <LoginForm />
    </div>
  );
}
