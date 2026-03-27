import type {
  ConversationDoc,
  GpsChatConversationDoc,
  GpsChatFlagDoc,
  UserDoc,
} from "@/lib/types";
import type { StudentProfileSpaceRow } from "@/lib/student-profile-load";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

function fmt(d: Date) {
  try {
    return d.toLocaleString();
  } catch {
    return String(d);
  }
}

export function StudentProfileFull(props: {
  user: UserDoc;
  gpsConversations: GpsChatConversationDoc[];
  flags: GpsChatFlagDoc[];
  spaces: StudentProfileSpaceRow[];
  spaceConversations: ConversationDoc[];
  variant: "teacher" | "admin" | "district";
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{props.user.name}</h1>
          <p className="text-sm text-muted-foreground">{props.user.email}</p>
          <p className="text-sm text-muted-foreground">
            Grade {props.user.grade ?? "—"}
          </p>
        </div>
        {(props.variant === "admin" || props.variant === "district") && (
          <Badge variant="outline" className="w-fit">
            {props.variant === "admin" ? "School admin view" : "District view"}
          </Badge>
        )}
      </div>

      <Tabs defaultValue="gps">
        <TabsList className="flex h-auto flex-wrap gap-1">
          <TabsTrigger value="gps">GPS Chat history</TabsTrigger>
          <TabsTrigger value="spaces">Spaces & Space chat</TabsTrigger>
          <TabsTrigger value="flags">Flags</TabsTrigger>
        </TabsList>

        <TabsContent value="gps" className="mt-4 space-y-3">
          <p className="text-sm text-muted-foreground">
            Full conversation history for district-supervised GPS Chat (newest first).
          </p>
          {props.gpsConversations.length === 0 ? (
            <p className="text-sm text-muted-foreground">No GPS Chat threads yet.</p>
          ) : (
            props.gpsConversations.map((c) => (
              <Card key={c._id.toHexString()} className="border-border/80">
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle className="text-base">{c.title}</CardTitle>
                    <div className="flex flex-wrap gap-1">
                      <Badge variant="secondary">{c.status}</Badge>
                      <Badge variant="outline">{c.totalMessages} messages</Badge>
                      {c.flagCount > 0 ? (
                        <Badge variant="destructive">{c.flagCount} flags</Badge>
                      ) : null}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Updated {fmt(c.lastMessageAt)}
                  </p>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="max-h-96 rounded-md border bg-muted/20 p-3">
                    <ul className="space-y-4 text-sm">
                      {(c.messages ?? []).map((m) => (
                        <li key={m.id} className="rounded-md bg-background/80 p-2">
                          <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span className="font-medium text-foreground">
                              {m.role}
                            </span>
                            <span>{fmt(m.timestamp)}</span>
                            {m.flagged ? (
                              <Badge variant="destructive" className="text-[10px]">
                                Flagged
                              </Badge>
                            ) : null}
                          </div>
                          <pre className="whitespace-pre-wrap font-sans text-sm">
                            {m.content}
                          </pre>
                        </li>
                      ))}
                    </ul>
                  </ScrollArea>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="spaces" className="mt-4 space-y-4">
          <div>
            <h2 className="text-sm font-semibold">Spaces this student is in</h2>
            {props.spaces.length === 0 ? (
              <p className="mt-1 text-sm text-muted-foreground">
                Not assigned to any visible Spaces.
              </p>
            ) : (
              <ul className="mt-2 space-y-2 text-sm">
                {props.spaces.map((s) => (
                  <li
                    key={s._id.toHexString()}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2"
                  >
                    <span className="font-medium">{s.title}</span>
                    <span className="text-xs text-muted-foreground">
                      Code {s.joinCode}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Separator />
          <div>
            <h2 className="text-sm font-semibold">Space chat sessions</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Messages from AI Spaces (teacher-supervised sessions).
            </p>
            {props.spaceConversations.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">No Space sessions.</p>
            ) : (
              props.spaceConversations.map((conv) => (
                <Card key={conv._id.toHexString()} className="mt-3 border-border/80">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">
                      Session {conv._id.toHexString().slice(-8)} ·{" "}
                      {conv.totalMessages} messages
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                      {fmt(conv.sessionStart)}
                      {conv.sessionEnd ? ` → ${fmt(conv.sessionEnd)}` : ""}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="max-h-80 rounded-md border bg-muted/20 p-3">
                      <ul className="space-y-3 text-sm">
                        {(conv.messages ?? []).map((m, i) => (
                          <li key={i} className="rounded-md bg-background/80 p-2">
                            <div className="mb-1 text-xs text-muted-foreground">
                              <span className="font-medium text-foreground">
                                {m.role}
                              </span>{" "}
                              · {fmt(m.timestamp)}
                            </div>
                            <pre className="whitespace-pre-wrap font-sans text-sm">
                              {m.content}
                            </pre>
                          </li>
                        ))}
                      </ul>
                    </ScrollArea>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="flags" className="mt-4 space-y-2">
          {props.flags.length === 0 ? (
            <p className="text-sm text-muted-foreground">No GPS Chat flags.</p>
          ) : (
            props.flags.map((f) => (
              <Card key={f._id.toHexString()} className="border-border/80">
                <CardContent className="pt-4 text-sm">
                  <div className="flex flex-wrap gap-2">
                    <Badge>{f.type}</Badge>
                    <Badge variant="outline">{f.severity}</Badge>
                    <Badge variant="secondary">{f.status}</Badge>
                  </div>
                  <p className="mt-2 text-muted-foreground">{fmt(f.createdAt)}</p>
                  <pre className="mt-2 max-h-40 overflow-auto rounded bg-muted/50 p-2 text-xs">
                    {f.triggerContent}
                  </pre>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
