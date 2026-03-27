"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { SchoolAnalyticsPayload } from "@/lib/analytics/school-stats";
import { StatTile } from "@/components/analytics/stat-tile";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle } from "lucide-react";

export function SchoolAnalyticsDashboard() {
  const [data, setData] = useState<SchoolAnalyticsPayload | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/analytics/school");
        if (!res.ok) {
          const j = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(j.error || `HTTP ${res.status}`);
        }
        const json = (await res.json()) as SchoolAnalyticsPayload;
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
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link href="/admin/alerts">Open alerts</Link>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link href="/admin/students">Students</Link>
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <StatTile title="Total accounts" value={data.users} />
        <StatTile title="Teachers and admins" value={data.teachers} />
        <StatTile title="Students" value={data.students} />
        <StatTile title="Spaces" value={data.spaces} />
        <StatTile title="Space conversations" value={data.spaceConversations} />
        <StatTile title="Messages in spaces" value={data.spaceMessagesTotal} />
        <StatTile title="GPS Chat threads" value={data.gpsConversations} />
        <StatTile title="GPS Chat messages" value={data.gpsMessagesTotal} />
        <StatTile
          title="Safety alerts (open)"
          value={data.safetyAlertsOpen}
          hint={`${data.safetyAlerts} total`}
        />
        <StatTile title="GPS flags (unreviewed)" value={data.gpsFlagsUnreviewed} />
      </div>
    </div>
  );
}
