"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MarkdownMessage } from "@/components/markdown-message";

export function TeacherAssistantPanel() {
  const [input, setInput] = useState("");
  const [out, setOut] = useState("");
  const [loading, setLoading] = useState(false);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Textarea
        rows={5}
        placeholder="Ask for lesson ideas, rubrics, parent email drafts…"
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      <Button
        type="button"
        disabled={loading || !input.trim()}
        onClick={async () => {
          setLoading(true);
          setOut("");
          try {
            const res = await fetch("/api/teacher/assistant", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                messages: [{ role: "user", content: input }],
              }),
            });
            const j = (await res.json()) as { text?: string; error?: string };
            setOut(j.text || j.error || "Error");
          } finally {
            setLoading(false);
          }
        }}
      >
        Generate
      </Button>
      {out ? (
        <div className="rounded-md border p-4">
          <MarkdownMessage content={out} />
        </div>
      ) : null}
    </div>
  );
}
