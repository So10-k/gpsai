"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TeacherAnalyticsPayload } from "@/lib/analytics/teacher-stats";
import { StatTile } from "@/components/analytics/stat-tile";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle } from "lucide-react";

const gold = "hsl(38 91% 55%)";
const muted = "hsl(var(--muted-foreground))";

export function TeacherReportsDashboard() {
  const [data, setData] = useState<TeacherAnalyticsPayload | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/analytics/teacher");
        if (!res.ok) {
          const j = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(j.error || `HTTP ${res.status}`);
        }
        const json = (await res.json()) as TeacherAnalyticsPayload;
        if (!cancelled) setData(json);
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : "Failed to load");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  if (err || !data) {
    return (
      <div
        className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive"
        role="alert"
      >
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
        {err ?? "No data"}
      </div>
    );
  }

  const chartData = data.activityLast7Days.map((d) => ({
    ...d,
    label: d.date.slice(5),
  }));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Space sessions in the last 7 days (by day, Eastern date). School-wide GPS Chat
          totals help you see overall adoption.
        </p>
        <Button variant="outline" size="sm" asChild>
          <Link href="/teacher/safety">Review safety</Link>
        </Button>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-foreground">Your teaching footprint</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile title="Spaces you created" value={data.spaces} />
          <StatTile title="Space conversations" value={data.spaceConversations} />
          <StatTile title="Messages in your spaces" value={data.spaceMessagesTotal} />
          <StatTile title="Lessons" value={data.lessons} />
          <StatTile title="Assessments" value={data.assessments} />
          <StatTile
            title="School GPS Chat threads"
            value={data.schoolGpsConversations}
            hint={`${data.schoolGpsMessagesTotal} messages district-wide in GPS Chat`}
          />
          <StatTile
            title="Open safety alerts (school)"
            value={data.schoolSafetyAlertsOpen}
            hint={`${data.schoolSafetyAlerts} total logged`}
          />
          <StatTile
            title="Unreviewed GPS flags (school)"
            value={data.schoolGpsFlagsUnreviewed}
            hint="Admins review under Alerts"
          />
        </div>
      </div>

      <div className="rounded-xl border border-border/80 bg-card p-4 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold">Space activity (7 days)</h2>
        <div className="h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="fillSessions" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={gold} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={gold} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border/60" />
              <XAxis
                dataKey="label"
                tick={{ fill: muted, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fill: muted, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "0.5rem",
                  border: "1px solid hsl(var(--border))",
                  background: "hsl(var(--card))",
                }}
              />
              <Area
                type="monotone"
                dataKey="sessions"
                name="Sessions"
                stroke={gold}
                fill="url(#fillSessions)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Each point is a calendar day: number of Space chat sessions you supervised.
        </p>
      </div>
    </div>
  );
}
