import Link from "next/link";

export default function DistrictCompliancePage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Compliance</h1>
      <p className="text-sm text-muted-foreground">
        Audit logs: <Link className="underline" href="/api/audit">/api/audit</Link>{" "}
        (district admin session required).
      </p>
      <p className="text-sm">
        See also <code className="rounded bg-muted px-1">docs/COMPLIANCE.md</code> and{" "}
        <code className="rounded bg-muted px-1">docs/PRIVACY_POLICY.md</code>.
      </p>
    </div>
  );
}
