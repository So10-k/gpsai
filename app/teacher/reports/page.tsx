import { TeacherReportsDashboard } from "@/components/teacher-reports-dashboard";

export default function TeacherReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reports and insights</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Space activity, your materials, and school-wide GPS Chat and safety signals you
          should know about.
        </p>
      </div>
      <TeacherReportsDashboard />
    </div>
  );
}
