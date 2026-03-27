import { DistrictAnalyticsDashboard } from "@/components/district-analytics-dashboard";

export default function DistrictReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">District reports</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Cross-school usage and supervision backlog for GPS Chat and safety alerts.
        </p>
      </div>
      <DistrictAnalyticsDashboard />
    </div>
  );
}
