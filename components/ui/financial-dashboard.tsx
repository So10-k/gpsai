"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ChevronRight, History, Library, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export type QuickAction = {
  icon: React.ElementType;
  title: string;
  description: string;
};

export type FinancialActivity = {
  icon: React.ReactNode;
  title: string;
  time: string;
  amount: number;
};

export type FinancialService = {
  icon: React.ElementType;
  title: string;
  description: string;
  isPremium?: boolean;
  hasAction?: boolean;
};

export interface FinancialDashboardProps {
  quickActions: QuickAction[];
  recentActivity: FinancialActivity[];
  financialServices: FinancialService[];
}

function IconWrapper({
  icon: Icon,
  className,
}: {
  icon: React.ElementType;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full p-2",
        className
      )}
    >
      <Icon className="h-5 w-5" />
    </div>
  );
}

export function FinancialDashboard({
  quickActions,
  recentActivity,
  financialServices,
}: FinancialDashboardProps) {
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { staggerChildren: 0.1 },
    },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="mx-auto max-w-2xl rounded-2xl border bg-card font-sans text-card-foreground shadow-sm"
    >
      <div className="p-4 md:p-6">
        <motion.div variants={itemVariants} className="relative mb-6">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            readOnly
            placeholder="Search or type a command…"
            className="w-full rounded-lg border bg-background py-2.5 pl-10 pr-4 text-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-md bg-muted p-1 font-mono text-xs text-muted-foreground sm:inline-flex">
            ⌘K
          </kbd>
        </motion.div>

        <motion.div
          variants={containerVariants}
          className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4"
        >
          {quickActions.map((action, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ scale: 1.05, backgroundColor: "hsl(var(--muted))" }}
              className="group cursor-pointer rounded-xl p-3 text-center transition-colors"
            >
              <IconWrapper
                icon={action.icon}
                className="mx-auto mb-2 bg-muted group-hover:bg-background"
              />
              <p className="text-sm font-medium">{action.title}</p>
              <p className="text-xs text-muted-foreground">
                {action.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        <motion.div variants={itemVariants} className="mb-6">
          <div className="mb-4 flex items-center gap-2">
            <History className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-sm font-semibold">Recent activity</h2>
          </div>
          <motion.ul variants={containerVariants} className="space-y-4">
            {recentActivity.map((activity, index) => (
              <motion.li
                key={index}
                variants={itemVariants}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  {React.isValidElement(activity.icon) ? (
                    activity.icon
                  ) : (
                    <IconWrapper
                      icon={activity.icon as React.ElementType}
                      className="bg-muted text-muted-foreground"
                    />
                  )}
                  <div>
                    <p className="text-sm font-medium">{activity.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {activity.time}
                    </p>
                  </div>
                </div>
                <div
                  className={cn(
                    "rounded p-1 px-2 font-mono text-sm",
                    activity.amount > 0
                      ? "bg-green-500/10 text-green-600 dark:text-green-400"
                      : "bg-red-500/10 text-red-600 dark:text-red-400"
                  )}
                >
                  {activity.amount > 0 ? "+" : "-"}$
                  {Math.abs(activity.amount).toFixed(2)}
                </div>
              </motion.li>
            ))}
          </motion.ul>
        </motion.div>

        <motion.div variants={itemVariants}>
          <div className="mb-4 flex items-center gap-2">
            <Library className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-sm font-semibold">Services</h2>
          </div>
          <motion.div variants={containerVariants} className="space-y-2">
            {financialServices.map((service, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{
                  scale: 1.02,
                  boxShadow: "0px 4px 10px hsla(var(--foreground), 0.05)",
                  backgroundColor: "hsl(var(--muted))",
                }}
                className="flex cursor-pointer items-center justify-between rounded-xl p-3 transition-all"
              >
                <div className="flex items-center gap-3">
                  <IconWrapper
                    icon={service.icon}
                    className="bg-muted-foreground/10"
                  />
                  <div>
                    <p className="flex items-center gap-2 text-sm font-medium">
                      {service.title}
                      {service.isPremium ? (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                          Premium
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {service.description}
                    </p>
                  </div>
                </div>
                {service.hasAction ? (
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                ) : null}
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
