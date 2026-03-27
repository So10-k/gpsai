"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { UserRole } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

type SchoolOption = { id: string; name: string };

type RowUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  schoolId: string;
  isActive?: boolean;
};

const DISTRICT_ROLES: UserRole[] = [
  "student",
  "teacher",
  "school_admin",
  "parent",
];
const SCHOOL_ROLES: UserRole[] = ["student", "teacher", "parent"];

export function AdminAccountsPanel(props: {
  variant: "district" | "school";
  schools?: SchoolOption[];
}) {
  const schoolById = useMemo(() => {
    const m = new Map<string, string>();
    for (const s of props.schools ?? []) m.set(s.id, s.name);
    return m;
  }, [props.schools]);

  const roleOptions = props.variant === "district" ? DISTRICT_ROLES : SCHOOL_ROLES;

  const [users, setUsers] = useState<RowUser[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<UserRole>(roleOptions[0]!);
  const [schoolId, setSchoolId] = useState(props.schools?.[0]?.id ?? "");
  const [grade, setGrade] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [formOk, setFormOk] = useState<string | null>(null);

  const [pwdUser, setPwdUser] = useState<RowUser | null>(null);
  const [newPwd, setNewPwd] = useState("");

  const loadUsers = useCallback(async () => {
    setLoadError(null);
    const r = await fetch("/api/admin/users");
    if (!r.ok) {
      setLoadError((await r.json().catch(() => ({})))?.error ?? "Failed to load");
      return;
    }
    const data = (await r.json()) as { users: RowUser[] };
    setUsers(data.users);
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (!roleOptions.includes(role)) setRole(roleOptions[0]!);
  }, [role, roleOptions]);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFormOk(null);
    setBusy(true);
    const gradeNum =
      role === "student" && grade.trim()
        ? parseInt(grade, 10)
        : undefined;
    const body: Record<string, unknown> = {
      email,
      password,
      name,
      role,
    };
    if (props.variant === "district") body.schoolId = schoolId;
    if (gradeNum !== undefined && !Number.isNaN(gradeNum)) body.grade = gradeNum;

    const r = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setBusy(false);
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      setFormError(j.error ?? "Create failed");
      return;
    }
    setFormOk("Account created.");
    setEmail("");
    setPassword("");
    setName("");
    setGrade("");
    void loadUsers();
  }

  async function setActive(u: RowUser, active: boolean) {
    setBusy(true);
    const r = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: active }),
    });
    setBusy(false);
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      setLoadError(j.error ?? "Update failed");
      return;
    }
    void loadUsers();
  }

  async function submitPasswordReset() {
    if (!pwdUser || newPwd.length < 6) return;
    setBusy(true);
    const r = await fetch(`/api/admin/users/${pwdUser.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: newPwd }),
    });
    setBusy(false);
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      setLoadError(j.error ?? "Reset failed");
      return;
    }
    setPwdUser(null);
    setNewPwd("");
    void loadUsers();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Accounts</h1>
        <p className="text-sm text-muted-foreground">
          Create and maintain sign-in accounts. There is no self-registration.
        </p>
      </div>

      {loadError ? (
        <p className="text-sm text-destructive" role="alert">
          {loadError}
        </p>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Create account</CardTitle>
          <CardDescription>
            Issue a temporary password (min 6 characters). The user will be
            prompted to set a new password (min 8 characters) before using the
            rest of the app.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onCreate} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="acc-email">Email</Label>
              <Input
                id="acc-email"
                type="email"
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="acc-name">Display name</Label>
              <Input
                id="acc-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="acc-password">Initial password</Label>
              <Input
                id="acc-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
            {props.variant === "district" ? (
              <div className="space-y-2 sm:col-span-2">
                <Label>School</Label>
                <Select value={schoolId} onValueChange={setSchoolId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select school" />
                  </SelectTrigger>
                  <SelectContent>
                    {(props.schools ?? []).map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}
            <div className="space-y-2">
              <Label>Role</Label>
              <Select
                value={role}
                onValueChange={(v) => setRole(v as UserRole)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roleOptions.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r.replace("_", " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {role === "student" ? (
              <div className="space-y-2">
                <Label htmlFor="acc-grade">Grade (optional)</Label>
                <Input
                  id="acc-grade"
                  inputMode="numeric"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  placeholder="e.g. 7"
                />
              </div>
            ) : null}
            {formError ? (
              <p className="text-sm text-destructive sm:col-span-2">{formError}</p>
            ) : null}
            {formOk ? (
              <p className="text-sm text-green-600 dark:text-green-500 sm:col-span-2">
                {formOk}
              </p>
            ) : null}
            <div className="sm:col-span-2">
              <Button type="submit" disabled={busy}>
                Create account
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Directory</CardTitle>
          <CardDescription>
            {users.length} account{users.length === 1 ? "" : "s"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[min(28rem,55vh)] rounded-md border">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-muted/80 backdrop-blur">
                <tr className="border-b">
                  <th className="p-2 font-medium">Email</th>
                  <th className="p-2 font-medium">Name</th>
                  <th className="p-2 font-medium">Role</th>
                  {props.variant === "district" ? (
                    <th className="p-2 font-medium">School</th>
                  ) : null}
                  <th className="p-2 font-medium">Status</th>
                  <th className="p-2 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b last:border-0">
                    <td className="p-2 align-top">{u.email}</td>
                    <td className="p-2 align-top">{u.name}</td>
                    <td className="p-2 align-top">{u.role}</td>
                    {props.variant === "district" ? (
                      <td className="p-2 align-top text-muted-foreground">
                        {schoolById.get(u.schoolId) ?? u.schoolId.slice(0, 8)}
                      </td>
                    ) : null}
                    <td className="p-2 align-top">
                      {u.isActive === false ? (
                        <Badge variant="destructive">Inactive</Badge>
                      ) : (
                        <Badge variant="secondary">Active</Badge>
                      )}
                    </td>
                    <td className="p-2 align-top">
                      <div className="flex flex-wrap gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busy}
                          onClick={() => setPwdUser(u)}
                        >
                          Reset password
                        </Button>
                        {u.isActive !== false ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={busy}
                            onClick={() => void setActive(u, false)}
                          >
                            Deactivate
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={busy}
                            onClick={() => void setActive(u, true)}
                          >
                            Activate
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollArea>
        </CardContent>
      </Card>

      <Dialog open={!!pwdUser} onOpenChange={(o) => !o && setPwdUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset password</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            New password for {pwdUser?.email}
          </p>
          <Input
            type="password"
            autoComplete="new-password"
            value={newPwd}
            onChange={(e) => setNewPwd(e.target.value)}
            minLength={6}
            placeholder="At least 6 characters"
          />
          <DialogFooter>
            <Button variant="secondary" onClick={() => setPwdUser(null)}>
              Cancel
            </Button>
            <Button
              disabled={newPwd.length < 6 || busy}
              onClick={() => void submitPasswordReset()}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
