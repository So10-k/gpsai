import { TeacherDashboardLive } from "@/components/teacher-dashboard-live";
import { TeacherDashboardSummary } from "@/components/teacher-dashboard-summary";

export default function TeacherDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Teacher dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Snapshot of your spaces and live student signals when realtime is enabled.
        </p>
      </div>
      <TeacherDashboardSummary />
      <TeacherDashboardLive />
    </div>
  );
}
