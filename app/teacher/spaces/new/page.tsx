"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SPACE_TEMPLATES } from "@/lib/space-templates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewSpacePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [templateId, setTemplateId] = useState(SPACE_TEMPLATES[0]?.id || "");
  const [systemPrompt, setSystemPrompt] = useState(
    SPACE_TEMPLATES[0]?.systemPrompt || ""
  );
  const [subject, setSubject] = useState(
    SPACE_TEMPLATES[0]?.subjectArea || "General"
  );
  const [type, setType] = useState(SPACE_TEMPLATES[0]?.type || "tutor");
  const [loading, setLoading] = useState(false);

  function applyTemplate(id: string) {
    const t = SPACE_TEMPLATES.find((x) => x.id === id);
    if (!t) return;
    setTemplateId(t.id);
    setSystemPrompt(t.systemPrompt);
    setSubject(t.subjectArea);
    setType(t.type);
    if (!title) setTitle(t.title);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">Create Space</h1>
      <Card>
        <CardHeader>
          <CardTitle>Wizard</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Template</Label>
            <Select value={templateId} onValueChange={applyTemplate}>
              <SelectTrigger>
                <SelectValue placeholder="Template" />
              </SelectTrigger>
              <SelectContent>
                {SPACE_TEMPLATES.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="sp">System prompt</Label>
            <Textarea
              id="sp"
              rows={8}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
            />
          </div>
          <Button
            type="button"
            disabled={loading || !title}
            onClick={async () => {
              setLoading(true);
              try {
                const res = await fetch("/api/spaces", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    title,
                    systemPrompt,
                    subjectArea: subject,
                    type,
                  }),
                });
                const j = (await res.json()) as { space?: { _id: string } };
                if (res.ok && j.space?._id) {
                  router.push(`/teacher/spaces/${j.space._id}`);
                }
              } finally {
                setLoading(false);
              }
            }}
          >
            Create
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
