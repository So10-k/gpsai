import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Mail, Shield } from "lucide-react";

export default function ParentHomePage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Learning summary</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          High-level updates about your child&apos;s use of GPS AI—never raw chat logs.
        </p>
      </div>

      <Card className="border-border/80 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" aria-hidden />
            <CardTitle className="text-lg">Weekly email</CardTitle>
          </div>
          <CardDescription>
            When your school enables summaries, you will receive a periodic digest by
            email. There is nothing to configure on this screen yet.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Questions about timing or content should go to your school office—they control
          roster linkage and policy.
        </CardContent>
      </Card>

      <Card className="border-border/80 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" aria-hidden />
            <CardTitle className="text-lg">Privacy</CardTitle>
          </div>
          <CardDescription>
            GPS AI is designed for FERPA-aligned handling. Student chat is supervised by
            authorized staff; parents see summaries, not transcripts.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
