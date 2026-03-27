"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trash2, Pencil } from "lucide-react";

type SchoolStudent = { id: string; name: string; email: string; grade?: number };

type ClassRow = {
  id: string;
  name: string;
  description: string;
  studentIds: string[];
  updatedAt: string;
};

export function TeacherClassesManager(props: {
  initialClasses: ClassRow[];
  schoolStudents: SchoolStudent[];
}) {
  const [classes, setClasses] = useState<ClassRow[]>(props.initialClasses);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [editing, setEditing] = useState<ClassRow | null>(null);

  const studentById = useMemo(() => {
    const m = new Map<string, SchoolStudent>();
    for (const s of props.schoolStudents) m.set(s.id, s);
    return m;
  }, [props.schoolStudents]);

  async function refresh() {
    const res = await fetch("/api/teacher/classes");
    if (!res.ok) return;
    const j = (await res.json()) as { classes: ClassRow[] };
    setClasses(j.classes);
  }

  async function createClass(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const studentIds = Object.entries(selected)
        .filter(([, v]) => v)
        .map(([k]) => k);
      const res = await fetch("/api/teacher/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description: desc || undefined,
          studentIds,
        }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(j.error || "Save failed");
      }
      setName("");
      setDesc("");
      setSelected({});
      await refresh();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  function startEdit(c: ClassRow) {
    setEditing(c);
    setName(c.name);
    setDesc(c.description);
    const sel: Record<string, boolean> = {};
    for (const sid of c.studentIds) sel[sid] = true;
    setSelected(sel);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setErr(null);
    setBusy(true);
    try {
      const studentIds = Object.entries(selected)
        .filter(([, v]) => v)
        .map(([k]) => k);
      const res = await fetch(`/api/teacher/classes/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description: desc || null,
          studentIds,
        }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(j.error || "Update failed");
      }
      setEditing(null);
      setName("");
      setDesc("");
      setSelected({});
      await refresh();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function removeClass(id: string) {
    if (!confirm("Delete this class roster?")) return;
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch(`/api/teacher/classes/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      await refresh();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      {err ? (
        <p className="text-sm text-destructive" role="alert">
          {err}
        </p>
      ) : null}

      <Card className="border-border/80">
        <CardHeader>
          <CardTitle className="text-lg">
            {editing ? "Edit class" : "Create a class"}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Add a named roster of students from your school. This is combined with
            students in your Spaces to determine who appears under{" "}
            <strong>My students</strong>.
          </p>
        </CardHeader>
        <CardContent>
          {editing ? (
            <div className="mb-4 flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditing(null);
                  setName("");
                  setDesc("");
                  setSelected({});
                }}
              >
                Cancel edit
              </Button>
            </div>
          ) : null}
          <form
            onSubmit={editing ? saveEdit : createClass}
            className="space-y-4"
          >
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="cname">Class name</Label>
                <Input
                  id="cname"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Period 3 ELA"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cdesc">Description (optional)</Label>
                <Input
                  id="cdesc"
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Short note"
                />
              </div>
            </div>
            <div>
              <Label className="mb-2 block">Students in this class</Label>
              <ScrollArea className="h-56 rounded-md border p-3">
                <ul className="space-y-2">
                  {props.schoolStudents.map((s) => (
                    <li key={s.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        id={`st-${s.id}`}
                        className="h-4 w-4 rounded border-input"
                        checked={!!selected[s.id]}
                        onChange={(e) =>
                          setSelected((prev) => ({
                            ...prev,
                            [s.id]: e.target.checked,
                          }))
                        }
                      />
                      <label htmlFor={`st-${s.id}`} className="cursor-pointer">
                        {s.name}{" "}
                        <span className="text-muted-foreground">
                          · gr {s.grade ?? "—"}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </ScrollArea>
            </div>
            <Button type="submit" disabled={busy}>
              {editing ? "Save changes" : "Save class"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-3 text-sm font-semibold">Your classes</h2>
        {classes.length === 0 ? (
          <p className="text-sm text-muted-foreground">No saved classes yet.</p>
        ) : (
          <ul className="space-y-3">
            {classes.map((c) => (
              <li key={c.id}>
                <Card className="border-border/80">
                  <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                    <div>
                      <CardTitle className="text-base">{c.name}</CardTitle>
                      {c.description ? (
                        <p className="text-sm text-muted-foreground">{c.description}</p>
                      ) : null}
                      <p className="text-xs text-muted-foreground">
                        {c.studentIds.length} students · updated{" "}
                        {new Date(c.updatedAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={busy}
                        onClick={() => startEdit(c)}
                        aria-label={`Edit ${c.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={busy}
                        onClick={() => void removeClass(c.id)}
                        aria-label={`Delete ${c.name}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="text-sm text-muted-foreground">
                      {c.studentIds.length === 0 ? (
                        <li>No students — edit by recreating or use Spaces.</li>
                      ) : (
                        c.studentIds.map((sid) => (
                          <li key={sid}>
                            {studentById.get(sid)?.name ?? sid.slice(-6)}
                          </li>
                        ))
                      )}
                    </ul>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
