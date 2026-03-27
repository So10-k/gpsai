"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { DistrictAnalyticsPayload } from "@/lib/analytics/district-stats";
import { StatTile } from "@/components/analytics/stat-tile";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle } from "lucide-react";

export function DistrictAnalyticsDashboard() {
  const [data, setData] = useState<DistrictAnalyticsPayload | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/analytics/district");
        if (!res.ok) {
          const j = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(j.error || `HTTP ${res.status}`);
        }
        const json = (await res.json()) as DistrictAnalyticsPayload;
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
        {Array.from({ length: 7 }).map((_, i) => (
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
          <Link href="/district/flags">GPS Chat flags</Link>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link href="/district/schools">Schools</Link>
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <StatTile title="Schools" value={data.schools} />
        <StatTile title="Total accounts" value={data.users} />
        <StatTile title="Students" value={data.students} />
        <StatTile title="Staff (teachers & admins)" value={data.staff} />
        <StatTile title="GPS Chat threads" value={data.gpsConversations} />
        <StatTile title="GPS Chat messages" value={data.gpsMessagesTotal} />
        <StatTile
          title="Open safety alerts"
          value={data.safetyAlertsOpen}
          hint="Across all schools in the district"
        />
        <StatTile
          title="Unreviewed GPS flags"
          value={data.gpsFlagsUnreviewed}
        />
      </div>
    </div>
  );
}
