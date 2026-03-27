"use client";

import { useTeacherSocket } from "@/hooks/use-teacher-socket";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

export function TeacherDashboardLive() {
  const { events, connected } = useTeacherSocket(true);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="border-border/80 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-lg">Live activity</CardTitle>
          <Badge
            variant={connected ? "default" : "secondary"}
            className={
              connected
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                : ""
            }
          >
            {connected ? "Live" : "Offline"}
          </Badge>
        </CardHeader>
        <CardContent>
          {!connected ? (
            <p className="mb-3 rounded-md border border-dashed bg-muted/40 p-3 text-xs text-muted-foreground">
              Start the Socket.io server with{" "}
              <code className="rounded bg-muted px-1 py-0.5">npm run socket</code>{" "}
              and set{" "}
              <code className="rounded bg-muted px-1 py-0.5">
                NEXT_PUBLIC_SOCKET_URL
              </code>{" "}
              if it is not on localhost:3001.
            </p>
          ) : null}
          <ScrollArea className="h-72 rounded-md border p-2">
            <ul className="space-y-2 text-sm">
              {events.length === 0 ? (
                <li className="text-muted-foreground">
                  {connected
                    ? "Waiting for student activity…"
                    : "Connect the realtime server to see live events."}
                </li>
              ) : (
                events
                  .slice()
                  .reverse()
                  .map((e, i) => (
                    <li key={i} className="rounded-md bg-muted/50 p-2">
                      <Badge variant="outline" className="mb-1">
                        {e.t}
                      </Badge>
                      <pre className="whitespace-pre-wrap text-xs">
                        {JSON.stringify(e.p, null, 2)}
                      </pre>
                    </li>
                  ))
              )}
            </ul>
          </ScrollArea>
        </CardContent>
      </Card>
      <Card className="border-border/80 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Safety alerts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            Critical alerts appear in the live feed when Socket.io is connected.
            Review flagged sessions and GPS Chat under{" "}
            <span className="font-medium text-foreground">Safety</span>.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
