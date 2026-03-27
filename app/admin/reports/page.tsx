import { SchoolAnalyticsDashboard } from "@/components/school-analytics-dashboard";

export default function AdminReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">School reports</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Enrollment, Spaces, GPS Chat volume, and open safety work for your school.
        </p>
      </div>
      <SchoolAnalyticsDashboard />
    </div>
  );
}
