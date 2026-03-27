"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Waves } from "@/components/ui/wave-background";
import { VaporizeTextCycle, Tag } from "@/components/ui/vapour-text-effect";
import {
  FinancialDashboard,
  type QuickAction,
  type FinancialActivity,
  type FinancialService,
} from "@/components/ui/financial-dashboard";
import { MetalButton } from "@/components/ui/liquid-glass-button";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BookOpen,
  Compass,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

const quickActions: QuickAction[] = [
  { icon: MessageSquare, title: "GPS Chat", description: "Supervised assistant" },
  { icon: BookOpen, title: "Spaces", description: "Teacher-led rooms" },
  { icon: ShieldCheck, title: "Safety", description: "Flags & review" },
  { icon: Sparkles, title: "Assistant", description: "Teacher tools" },
];

const recentActivity: FinancialActivity[] = [
  {
    icon: <Compass className="h-8 w-8 text-gps-gold" />,
    title: "Pilot readiness",
    time: "This week",
    amount: 100,
  },
  {
    icon: <Users className="h-8 w-8 text-primary" />,
    title: "District accounts",
    time: "Active",
    amount: 250,
  },
];

const services: FinancialService[] = [
  {
    icon: ShieldCheck,
    title: "FERPA-aligned design",
    description: "Role-based access and audit trails",
    isPremium: false,
  },
  {
    icon: Sparkles,
    title: "Groq inference",
    description: "Fast classroom responses",
    hasAction: true,
  },
];

export function HomeMarketing() {
  const router = useRouter();
  return (
    <div
      id="main-content"
      tabIndex={-1}
      className="lab-bg relative min-h-screen overflow-x-hidden bg-[#030712] text-white outline-none"
    >
      <div className="absolute inset-0 z-0">
        <Waves
          className="h-full w-full"
          strokeColor="rgba(245, 166, 35, 0.35)"
          backgroundColor="transparent"
          pointerSize={0.35}
        />
      </div>
      <div className="relative z-10 mx-auto max-w-5xl px-4 py-16">
        <div className="mb-10 text-center">
          <p className="mb-2 text-sm font-medium uppercase tracking-widest text-gps-gold">
            Greenwich Public Schools
          </p>
          <VaporizeTextCycle
            texts={["GPS AI", "Learn together", "Safely"]}
            font={{
              fontFamily: "inherit",
              fontSize: "clamp(2.25rem, 6vw, 3.75rem)",
              fontWeight: 600,
            }}
            color="rgb(248, 250, 252)"
            tag={Tag.H1}
          />
          <p className="mx-auto mt-4 max-w-xl text-sm text-white/60">
            District-controlled AI for spaces, GPS Chat, and teacher workflows—
            with supervision built in.
          </p>
        </div>

        <div className="mb-12 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <MetalButton
            variant="gold"
            type="button"
            className="min-w-[200px]"
            onClick={() => router.push("/login")}
          >
            Login with Google
          </MetalButton>
          <LiquidOutlineLink />
        </div>

        <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
          <Card className="border-white/10 bg-white/5 text-white shadow-xl backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-white">Get started</CardTitle>
              <CardDescription className="text-white/70">
                Accounts are issued by your school or district administrator.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                asChild
                className="w-full bg-gps-navy text-white hover:bg-gps-navy/90"
                size="lg"
              >
                <Link href="/login">Continue to login</Link>
              </Button>
            </CardContent>
          </Card>

          <div className="dark rounded-2xl border border-white/10 bg-black/20 p-2 backdrop-blur-md">
            <FinancialDashboard
              quickActions={quickActions}
              recentActivity={recentActivity}
              financialServices={services}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function LiquidOutlineLink() {
  return (
    <Button
      asChild
      variant="outline"
      className="border-white/20 bg-white/5 text-white hover:bg-white/10"
    >
      <Link href="/login">Alternate entry</Link>
    </Button>
  );
}
