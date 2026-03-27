"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { MarkdownMessage } from "@/components/markdown-message";

type Msg = { role: "user" | "assistant"; content: string };

export function SpaceChat({ spaceId }: { spaceId: string }) {
  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [input, setInput] = React.useState("");
  const [streaming, setStreaming] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [hydrating, setHydrating] = React.useState(true);
  const [conversationId, setConversationId] = React.useState<string | null>(null);
  const bottomRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    let cancelled = false;
    setHydrating(true);
    void (async () => {
      try {
        const res = await fetch(`/api/spaces/${spaceId}/chat`);
        if (!res.ok || cancelled) return;
        const d = (await res.json()) as {
          conversationId?: string;
          messages?: Msg[];
        };
        if (cancelled) return;
        if (d.conversationId) setConversationId(d.conversationId);
        if (d.messages?.length) setMessages(d.messages);
      } finally {
        if (!cancelled) setHydrating(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [spaceId]);

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming, hydrating]);

  async function send(mode?: "simpler" | "deeper") {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    const text = mode
      ? (lastUser?.content || input).trim()
      : input.trim();
    if (!text || busy) return;
    setBusy(true);
    if (!mode) {
      setMessages((m) => [...m, { role: "user", content: text }]);
      setInput("");
    }
    setStreaming("");
    try {
      const res = await fetch(`/api/spaces/${spaceId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          conversationId: conversationId || undefined,
          mode: mode === "simpler" ? "simpler" : mode === "deeper" ? "deeper" : "normal",
        }),
      });
      if (!res.ok || !res.body) {
        setMessages((m) => [
          ...m,
          { role: "assistant", content: "Something went wrong. Try again." },
        ]);
        setBusy(false);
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
              id?: string;
              text?: string;
              message?: string;
            };
            if (ev.type === "conversationId" && ev.id) setConversationId(ev.id);
            if (ev.type === "token" && ev.text) {
              assistant += ev.text;
              setStreaming(assistant);
            }
            if (ev.type === "error") {
              assistant += `\n${ev.message || "Error"}`;
              setStreaming(assistant);
            }
          } catch {
            /* ignore */
          }
        }
      }
      setMessages((m) => [...m, { role: "assistant", content: assistant || " " }]);
      setStreaming("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-3xl flex-col gap-3">
      <ScrollArea className="flex-1 rounded-md border p-4">
        <div className="space-y-4 pr-4">
          {hydrating ? (
            <p className="text-sm text-muted-foreground">Loading your Space…</p>
          ) : null}
          {messages.map((m, i) => (
            <div
              key={i}
              className={cn(
                "rounded-lg px-3 py-2 text-sm",
                m.role === "user"
                  ? "ml-8 bg-primary/10 text-right"
                  : "mr-8 bg-muted"
              )}
            >
              {m.role === "user" ? (
                <div className="whitespace-pre-wrap">{m.content}</div>
              ) : (
                <MarkdownMessage content={m.content} />
              )}
            </div>
          ))}
          {streaming ? (
            <div className="mr-8 rounded-lg bg-muted px-3 py-2 text-sm">
              <MarkdownMessage content={streaming} />
            </div>
          ) : null}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={busy}
          onClick={() => send("simpler")}
        >
          I don&apos;t understand
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={busy}
          onClick={() => send("deeper")}
        >
          Go deeper
        </Button>
      </div>
      <div className="flex gap-2">
        <Textarea
          rows={2}
          className="min-h-[60px] flex-1"
          placeholder="Message your Space…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send();
            }
          }}
          disabled={busy}
        />
        <Button type="button" disabled={busy} onClick={() => void send()}>
          Send
        </Button>
      </div>
    </div>
  );
}
