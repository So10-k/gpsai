import { getDb } from "@/lib/mongodb";
import { getSession } from "@/lib/auth/session";
import { ObjectId } from "mongodb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDistrictAnalyticsPayload } from "@/lib/analytics/district-stats";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Building2 } from "lucide-react";

export default async function DistrictOverviewPage() {
  const session = await getSession();
  const db = await getDb();
  const districtId = new ObjectId(session!.user.districtId);
  const stats = await getDistrictAnalyticsPayload(db, districtId);

  const highlights = [
    { label: "Schools", value: stats.schools },
    { label: "Total accounts", value: stats.users },
    { label: "Students", value: stats.students },
    { label: "Staff", value: stats.staff },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-gps-gold">
            <Building2 className="h-5 w-5" aria-hidden />
            <span className="text-xs font-semibold uppercase tracking-wider">
              District
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">District overview</h1>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Cross-school footprint and supervision queue for GPS AI.
          </p>
        </div>
        <Button asChild variant="default" className="gap-2 self-start sm:self-auto">
          <Link href="/district/reports">
            District reports <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {highlights.map((h) => (
          <Card
            key={h.label}
            className="border-border/80 bg-gradient-to-b from-card to-muted/20 shadow-sm"
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {h.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold tabular-nums tracking-tight">
                {h.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-border/80 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">GPS Chat</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              <span className="font-medium text-foreground">
                {stats.gpsConversations}
              </span>{" "}
              conversations ·{" "}
              <span className="font-medium text-foreground">
                {stats.gpsMessagesTotal}
              </span>{" "}
              messages
            </p>
            <p>
              <span className="font-medium text-foreground">
                {stats.gpsFlagsUnreviewed}
              </span>{" "}
              unreviewed flags
            </p>
            <Button variant="outline" size="sm" className="mt-2" asChild>
              <Link href="/district/flags">Review flags</Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="border-border/80 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Safety</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              <span className="font-medium text-foreground">
                {stats.safetyAlertsOpen}
              </span>{" "}
              open safety alerts across all schools in the district.
            </p>
            <Button variant="outline" size="sm" className="mt-2" asChild>
              <Link href="/district/compliance">Compliance hub</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
