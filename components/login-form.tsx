"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>GPS AI</CardTitle>
        <CardDescription>
          Sign in with the email and password issued by your school or district
          administrator. There is no self-registration.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            setLoading(true);
            void signIn("credentials", {
              email,
              password,
              redirect: false,
            }).then((r) => {
              setLoading(false);
              if (r?.error) {
                setError("Invalid email, password, or account is inactive.");
              } else if (r?.ok && r.url) {
                window.location.href = r.url;
              } else if (r?.ok) {
                window.location.href = "/";
              }
            });
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="email">School email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@greenwichschools.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
