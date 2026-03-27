import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { ChangePasswordForm } from "@/components/change-password-form";
import { SignOutButton } from "@/components/sign-out-button";

export default async function AccountPasswordPage() {
  const session = await getSession();
  if (!session?.user?.id) {
    redirect("/login");
  }

  return (
    <div
      id="main-content"
      tabIndex={-1}
      className="flex min-h-screen flex-col items-center justify-center bg-muted p-4 outline-none"
    >
      <div className="mb-6 flex w-full max-w-md justify-end">
        <SignOutButton />
      </div>
      <ChangePasswordForm force={session.user.mustChangePassword === true} />
    </div>
  );
}
