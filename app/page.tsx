import { getSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { homeForRole } from "@/lib/redirects";
import { HomeMarketing } from "@/components/home-marketing";

export default async function HomePage() {
  const session = await getSession();
  if (session?.user?.role) {
    if (session.user.mustChangePassword) {
      redirect("/account/password");
    }
    redirect(homeForRole(session.user.role));
  }

  return <HomeMarketing />;
}
