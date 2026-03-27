"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function JoinSpacePage() {
  const sp = useSearchParams();
  const router = useRouter();
  const [spaceId, setSpaceId] = useState(sp.get("space") || "");
  const [code, setCode] = useState(sp.get("code") || "");
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-2xl font-semibold">Join a Space</h1>
      <Card>
        <CardHeader>
          <CardTitle>Enter join code</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="sid">Space ID (from link)</Label>
            <Input
              id="sid"
              value={spaceId}
              onChange={(e) => setSpaceId(e.target.value)}
              placeholder="MongoDB ObjectId"
            />
          </div>
          <div>
            <Label htmlFor="code">6-character code</Label>
            <Input
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              maxLength={6}
            />
          </div>
          {msg ? <p className="text-sm text-destructive">{msg}</p> : null}
          <Button
            type="button"
            className="w-full"
            disabled={loading}
            onClick={async () => {
              setMsg(null);
              setLoading(true);
              try {
                const res = await fetch(`/api/spaces/${spaceId}/join`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ code }),
                });
                const j = (await res.json()) as { error?: string; spaceId?: string };
                if (!res.ok) {
                  setMsg(j.error || "Failed");
                  return;
                }
                router.push(`/student/spaces/${j.spaceId || spaceId}`);
              } finally {
                setLoading(false);
              }
            }}
          >
            Join
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
