"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { GpsChatAnimatedComposer } from "@/components/ui/gps-chat-animated-composer";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { MarkdownMessage } from "@/components/markdown-message";
import { cn } from "@/lib/utils";
import { isToday, isYesterday, subDays } from "date-fns";
import { ThemeToggle } from "@/components/theme-toggle";
import { SignOutButton } from "@/components/sign-out-button";
import { Compass } from "lucide-react";

type ConvListItem = {
  _id: string;
  title: string;
  lastMessageAt: string;
};

type Msg = {
  id?: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
  flagged?: boolean;
};

function groupLabel(d: Date): string {
  if (isToday(d)) return "Today";
  if (isYesterday(d)) return "Yesterday";
  if (d > subDays(new Date(), 7)) return "Last 7 days";
  return "Older";
}

export function GpsChatApp({
  initialConversationId,
}: {
  initialConversationId?: string;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [list, setList] = React.useState<ConvListItem[]>([]);
  const [activeId, setActiveId] = React.useState<string | null>(
    initialConversationId || null
  );

  React.useEffect(() => {
    if (initialConversationId) setActiveId(initialConversationId);
  }, [initialConversationId]);
  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [input, setInput] = React.useState("");
  const [streaming, setStreaming] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const bottomRef = React.useRef<HTMLDivElement>(null);

  const loadList = React.useCallback(async () => {
    const res = await fetch("/api/chat/conversations");
    if (!res.ok) return;
    const j = (await res.json()) as { conversations: ConvListItem[] };
    setList(j.conversations || []);
  }, []);

  const loadConv = React.useCallback(async (id: string) => {
    const res = await fetch(`/api/chat/conversations/${id}`);
    if (!res.ok) return;
    const j = (await res.json()) as {
      conversation: { messages: Msg[] };
    };
    setMessages(j.conversation?.messages || []);
  }, []);

  React.useEffect(() => {
    void loadList();
  }, [loadList]);

  React.useEffect(() => {
    if (activeId) {
      void loadConv(activeId);
      router.replace(`/chat/${activeId}`);
    }
  }, [activeId, loadConv, router]);

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  async function newChat() {
    const res = await fetch("/api/chat/conversations", { method: "POST" });
    if (!res.ok) return;
    const j = (await res.json()) as { id?: string };
    if (j.id) {
      setActiveId(j.id);
      setMessages([]);
      await loadList();
    }
  }

  async function send(regenerate?: boolean) {
    if (!activeId || busy) return;
    const text = input.trim();
    if (!text && !regenerate) return;
    setBusy(true);
    if (!regenerate && text) {
      setMessages((m) => [
        ...m,
        { role: "user", content: text, timestamp: new Date().toISOString() },
      ]);
      setInput("");
    }
    setStreaming("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: activeId,
          message: regenerate ? "" : text,
          regenerate: !!regenerate,
        }),
      });
      if (!res.ok || !res.body) {
        setMessages((m) => [
          ...m,
          { role: "assistant", content: "Request failed. Try again." },
        ]);
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      let assistant = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() || "";
        for (const block of parts) {
          const line = block.replace(/^data:\s*/, "").trim();
          if (!line) continue;
          try {
            const ev = JSON.parse(line) as {
              type: string;
              text?: string;
              message?: string;
            };
            if (ev.type === "token" && ev.text) {
              assistant += ev.text;
              setStreaming(assistant);
            }
          } catch {
            /* ignore */
          }
        }
      }
      setMessages((m) => [
        ...m,
        { role: "assistant", content: assistant || " ", timestamp: new Date().toISOString() },
      ]);
      setStreaming("");
      await loadList();
      if (activeId) await loadConv(activeId);
    } finally {
      setBusy(false);
    }
  }

  const grouped = React.useMemo(() => {
    const m = new Map<string, ConvListItem[]>();
    for (const c of list) {
      const d = new Date(c.lastMessageAt);
      const k = groupLabel(d);
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(c);
    }
    return m;
  }, [list]);

  return (
    <div className="flex h-[calc(100vh-2rem)] max-h-[900px] flex-col rounded-lg border bg-background shadow-sm md:h-[calc(100vh-4rem)]">
      <header className="flex items-center justify-between border-b px-4 py-2">
        <div className="flex items-center gap-2">
          <Compass className="h-6 w-6 text-gps-gold" />
          <span className="font-semibold text-gps-navy dark:text-foreground">
            GPS Chat · Powered by Groq
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link
              href={
                session?.user?.role === "student"
                  ? "/student/spaces"
                  : session?.user?.role === "district_admin"
                    ? "/district/overview"
                    : "/teacher/dashboard"
              }
            >
              Dashboard
            </Link>
          </Button>
          <ThemeToggle />
          <SignOutButton />
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-64 shrink-0 flex-col border-r md:flex">
          <div className="p-2">
            <Button className="w-full" size="sm" onClick={() => void newChat()}>
              New chat
            </Button>
          </div>
          <ScrollArea className="flex-1 px-2 pb-4">
            {["Today", "Yesterday", "Last 7 days", "Older"].map((label) => {
              const items = grouped.get(label);
              if (!items?.length) return null;
              return (
                <div key={label} className="mb-4">
                  <div className="px-2 py-1 text-xs font-medium text-muted-foreground">
                    {label}
                  </div>
                  <ul className="space-y-1">
                    {items.map((c) => (
                      <li key={c._id}>
                        <button
                          type="button"
                          onClick={() => setActiveId(c._id)}
                          className={cn(
                            "w-full rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted",
                            activeId === c._id && "bg-muted font-medium"
                          )}
                        >
                          {c.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </ScrollArea>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="border-b p-2 md:hidden">
            <Button size="sm" variant="outline" onClick={() => void newChat()}>
              New chat
            </Button>
          </div>
          <ScrollArea className="min-h-0 flex-1">
            <div className="mx-auto max-w-[760px] space-y-4 px-4 py-6">
              {!activeId ? (
                <p className="text-center text-sm text-muted-foreground">
                  Select a chat or start a new one.
                </p>
              ) : null}
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex",
                    m.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[90%] rounded-lg px-3 py-2",
                      m.role === "user"
                        ? "text-sm bg-sky-100 text-foreground dark:bg-sky-950/40"
                        : "w-full bg-muted/60"
                    )}
                  >
                    {m.role === "assistant" ? (
                      <MarkdownMessage content={m.content} />
                    ) : (
                      <span className="whitespace-pre-wrap text-sm">{m.content}</span>
                    )}
                  </div>
                </div>
              ))}
              {streaming ? (
                <div className="max-w-[760px] rounded-lg bg-muted/60 px-3 py-2">
                  <MarkdownMessage content={streaming} />
                </div>
              ) : null}
              <div ref={bottomRef} />
            </div>
          </ScrollArea>
          <Separator />
          <div className="mx-auto w-full max-w-[760px] p-3">
            <GpsChatAnimatedComposer
              value={input}
              onChange={setInput}
              onSend={() => void send()}
              onRegenerate={() => void send(true)}
              disabled={!activeId}
              busy={busy}
              placeholder="Message GPS Chat…"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
