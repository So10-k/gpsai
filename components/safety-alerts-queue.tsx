"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChevronDown, ChevronUp } from "lucide-react";

export type SerializedSafetyAlert = {
  id: string;
  studentId: string;
  severity: string;
  type: string;
  triggerMessage: string;
  status: string;
  createdAt: string;
  notes?: string;
};

export function SafetyAlertsQueue(props: {
  alerts: SerializedSafetyAlert[];
  studentProfileHref: string;
}) {
  const [rows, setRows] = React.useState(props.alerts);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [notes, setNotes] = React.useState<Record<string, string>>({});
  const [busy, setBusy] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  React.useEffect(() => {
    setRows(props.alerts);
  }, [props.alerts]);

  async function patch(id: string, status: string) {
    setErr(null);
    setBusy(id);
    try {
      const res = await fetch("/api/safety/alerts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status,
          notes: notes[id]?.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(j.error || "Update failed");
      }
      setRows((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, status, notes: notes[id]?.trim() || r.notes } : r
        )
      );
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(null);
    }
  }

  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No open safety alerts. Critical Space messages create alerts here.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {err ? (
        <p className="text-sm text-destructive" role="alert">
          {err}
        </p>
      ) : null}
      {rows.map((a) => {
        const expanded = openId === a.id;
        return (
          <Card key={a.id} className="border-border/80">
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap gap-2">
                    <Badge
                      variant={
                        a.severity === "critical"
                          ? "destructive"
                          : a.severity === "high"
                            ? "destructive"
                            : "secondary"
                      }
                    >
                      {a.severity}
                    </Badge>
                    <Badge variant="outline">{a.type}</Badge>
                    <Badge variant="outline">{a.status}</Badge>
                  </div>
                  <CardTitle className="mt-2 text-base">Alert</CardTitle>
                  <CardDescription>
                    {new Date(a.createdAt).toLocaleString()}
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="gap-1"
                  onClick={() => setOpenId(expanded ? null : a.id)}
                >
                  {expanded ? (
                    <>
                      Hide <ChevronUp className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      View <ChevronDown className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground line-clamp-3">
                {a.triggerMessage}
              </p>
              {expanded ? (
                <>
                  <div className="rounded-md border bg-muted/30 p-3 text-sm">
                    <p className="text-xs font-medium text-muted-foreground">
                      Trigger content
                    </p>
                    <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap font-sans">
                      {a.triggerMessage}
                    </pre>
                  </div>
                  <div>
                    <Link
                      href={`${props.studentProfileHref}${a.studentId}`}
                      className="text-sm font-medium text-primary underline"
                    >
                      Open student profile
                    </Link>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium" htmlFor={`notes-${a.id}`}>
                      Staff notes
                    </label>
                    <Textarea
                      id={`notes-${a.id}`}
                      rows={3}
                      placeholder="What you did, who was notified, follow-up…"
                      value={notes[a.id] ?? a.notes ?? ""}
                      onChange={(e) =>
                        setNotes((n) => ({ ...n, [a.id]: e.target.value }))
                      }
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={busy === a.id}
                      onClick={() => void patch(a.id, "in-progress")}
                    >
                      Mark in progress
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={busy === a.id}
                      onClick={() => void patch(a.id, "escalated")}
                    >
                      Escalate
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      disabled={busy === a.id}
                      onClick={() => void patch(a.id, "resolved")}
                    >
                      Mark resolved
                    </Button>
                  </div>
                </>
              ) : null}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
