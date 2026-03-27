import Link from "next/link";
import type { UserRole } from "@/lib/types";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { AppShellNav } from "@/components/app-shell-nav";
import { Compass } from "lucide-react";

export type NavItem = { href: string; label: string; flagKey?: "gps_flags" };

export function AppShell(props: {
  title: string;
  nav: NavItem[];
  children: React.ReactNode;
  userName?: string | null;
  role: UserRole;
  flagGps?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside
        className="border-b bg-gps-navy text-white md:w-56 md:border-b-0 md:border-r"
        aria-label={`${props.title} navigation`}
      >
        <div className="flex items-center gap-2 p-4">
          <Compass className="h-8 w-8 shrink-0 text-gps-gold" aria-hidden />
          <div>
            <div className="text-sm font-bold">GPS AI</div>
            <div className="text-xs opacity-80">{props.title}</div>
          </div>
        </div>
        <AppShellNav nav={props.nav} flagGps={props.flagGps} />
        <div className="mt-auto hidden flex-col gap-2 p-4 md:flex">
          <div className="text-xs opacity-80">{props.userName}</div>
          <Link
            href="/account/password"
            className="text-xs underline opacity-80 hover:opacity-100"
          >
            Change password
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <SignOutButton />
          </div>
        </div>
      </aside>
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 bg-background p-4 outline-none md:p-8"
      >
        {props.children}
      </main>
      <div className="flex flex-col gap-2 border-t p-2 md:hidden">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">{props.userName}</span>
          <div className="flex gap-2">
            <ThemeToggle />
            <SignOutButton />
          </div>
        </div>
        <Link
          href="/account/password"
          className="text-center text-xs text-muted-foreground underline"
        >
          Change password
        </Link>
      </div>
    </div>
  );
}
