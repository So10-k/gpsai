"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { TeacherAnalyticsPayload } from "@/lib/analytics/teacher-stats";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { BookOpen, Layers, MessageSquare, ShieldAlert } from "lucide-react";

export function TeacherDashboardSummary() {
  const [data, setData] = useState<TeacherAnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/analytics/teacher");
        if (res.ok) {
          const json = (await res.json()) as TeacherAnalyticsPayload;
          if (!cancelled) setData(json);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <Skeleton className="h-24 w-full rounded-xl" />;
  }

  if (!data) return null;

  const items = [
    { label: "Spaces", value: data.spaces, icon: Layers, href: "/teacher/spaces" },
    {
      label: "Space chats",
      value: data.spaceConversations,
      icon: MessageSquare,
      href: "/teacher/reports",
    },
    { label: "Lessons", value: data.lessons, icon: BookOpen, href: "/teacher/lessons" },
    {
      label: "Open alerts (school)",
      value: data.schoolSafetyAlertsOpen,
      icon: ShieldAlert,
      href: "/teacher/safety",
      warn: data.schoolSafetyAlertsOpen > 0,
    },
  ];

  return (
    <Card className="border-border/80 shadow-sm">
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid flex-1 grid-cols-2 gap-3 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 py-2"
            >
              <item.icon
                className={
                  item.warn
                    ? "h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
                    : "h-4 w-4 shrink-0 text-muted-foreground"
                }
                aria-hidden
              />
              <div>
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="text-lg font-semibold tabular-nums">{item.value}</p>
              </div>
            </div>
          ))}
        </div>
        <Button variant="secondary" size="sm" className="shrink-0" asChild>
          <Link href="/teacher/reports">Full reports</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
