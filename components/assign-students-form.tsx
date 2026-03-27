"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AssignStudentsForm(props: {
  spaceId: string;
  assigned: string[];
  students: { id: string; name: string; email: string }[];
}) {
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(props.assigned)
  );
  const [saving, setSaving] = useState(false);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Assigned students</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="max-h-56 space-y-2 overflow-y-auto rounded border p-2">
          {props.students.map((s) => (
            <label key={s.id} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={selected.has(s.id)}
                onChange={(e) => {
                  setSelected((prev) => {
                    const n = new Set(prev);
                    if (e.target.checked) n.add(s.id);
                    else n.delete(s.id);
                    return n;
                  });
                }}
              />
              <span>
                {s.name} <span className="text-muted-foreground">({s.email})</span>
              </span>
            </label>
          ))}
        </div>
        <div>
          <Button
            type="button"
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              try {
                await fetch(`/api/spaces/${props.spaceId}`, {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    assignedStudents: Array.from(selected),
                  }),
                });
              } finally {
                setSaving(false);
              }
            }}
          >
            Save roster
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
