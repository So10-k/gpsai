"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/components/app-shell";

function navItemActive(href: string, pathname: string | null) {
  if (!pathname) return false;
  if (pathname === href) return true;
  if (href === "/") return false;
  return pathname.startsWith(`${href}/`);
}

export function AppShellNav({
  nav,
  flagGps,
}: {
  nav: NavItem[];
  flagGps?: boolean;
}) {
  const pathname = usePathname();

  return (
    <nav
      className="flex flex-row gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:px-2"
      aria-label="Primary navigation"
    >
      {nav.map((n) => {
        const active = navItemActive(n.href, pathname);
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-2 text-sm outline-none transition-colors hover:bg-white/10",
              "focus-visible:ring-2 focus-visible:ring-gps-gold focus-visible:ring-offset-2 focus-visible:ring-offset-gps-navy",
              active && "bg-white/15 font-medium text-gps-gold",
              n.href.includes("/chat") && flagGps && "ring-2 ring-red-400"
            )}
          >
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
