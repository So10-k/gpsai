import { env } from "@/lib/env";

/** Comma-separated list from `ALLOWED_EMAIL_DOMAINS` (e.g. greenwichschools.org). */
export function parseAllowedEmailDomains(): string[] {
  return env.ALLOWED_EMAIL_DOMAINS.split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);
}

export function isEmailDomainAllowed(email: string): boolean {
  const at = email.lastIndexOf("@");
  if (at < 0) return false;
  const domain = email.slice(at + 1).toLowerCase();
  return parseAllowedEmailDomains().includes(domain);
}
