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

export type SerializedGpsFlag = {
  id: string;
  studentId: string;
  conversationId: string;
  type: string;
  severity: string;
  status: string;
  triggerContent: string;
  createdAt: string;
};

export function GpsFlagsQueue(props: {
  flags: SerializedGpsFlag[];
  variant: "admin" | "district";
  studentProfileHref: string;
}) {
  const [rows, setRows] = React.useState(props.flags);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [notes, setNotes] = React.useState<Record<string, string>>({});
  const [busy, setBusy] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  React.useEffect(() => {
    setRows(props.flags);
  }, [props.flags]);

  function patchUrl(flagId: string) {
    return props.variant === "admin"
      ? `/api/admin/chat/flags/${flagId}`
      : `/api/district/flags/${flagId}`;
  }

  async function markReviewed(id: string, status: string) {
    setErr(null);
    setBusy(id);
    try {
      const res = await fetch(patchUrl(id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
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
          r.id === id
            ? {
                ...r,
                status,
              }
            : r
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
      <p className="text-sm text-muted-foreground">No GPS Chat flags in this view.</p>
    );
  }

  return (
    <div className="space-y-3">
      {err ? (
        <p className="text-sm text-destructive" role="alert">
          {err}
        </p>
      ) : null}
      {rows.map((f) => {
        const expanded = openId === f.id;
        const isOpen = f.status === "unreviewed" || f.status === "open";
        return (
          <Card key={f.id} className="border-border/80">
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline">{f.type}</Badge>
                    <Badge
                      variant={
                        f.severity === "critical" || f.severity === "high"
                          ? "destructive"
                          : "secondary"
                      }
                    >
                      {f.severity}
                    </Badge>
                    <Badge variant="outline">{f.status}</Badge>
                  </div>
                  <CardTitle className="mt-2 text-base">GPS Chat flag</CardTitle>
                  <CardDescription>
                    {new Date(f.createdAt).toLocaleString()}
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="gap-1"
                  onClick={() => setOpenId(expanded ? null : f.id)}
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
              <p className="text-sm text-muted-foreground line-clamp-2">
                {f.triggerContent}
              </p>
              {expanded ? (
                <>
                  <div className="rounded-md border bg-muted/30 p-3 text-sm">
                    <pre className="max-h-56 overflow-auto whitespace-pre-wrap font-sans text-sm">
                      {f.triggerContent}
                    </pre>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Conversation ID: {f.conversationId}
                    </p>
                  </div>
                  <Link
                    href={`${props.studentProfileHref}${f.studentId}`}
                    className="text-sm font-medium text-primary underline"
                  >
                    Open student profile
                  </Link>
                  <div className="space-y-2">
                    <label className="text-xs font-medium" htmlFor={`fn-${f.id}`}>
                      Review notes
                    </label>
                    <Textarea
                      id={`fn-${f.id}`}
                      rows={3}
                      placeholder="Resolution, false positive, follow-up…"
                      value={notes[f.id] ?? ""}
                      onChange={(e) =>
                        setNotes((n) => ({ ...n, [f.id]: e.target.value }))
                      }
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      disabled={busy === f.id || !isOpen}
                      onClick={() => void markReviewed(f.id, "reviewed")}
                    >
                      Mark reviewed
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={busy === f.id || !isOpen}
                      onClick={() => void markReviewed(f.id, "dismissed")}
                    >
                      Dismiss (false positive)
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
