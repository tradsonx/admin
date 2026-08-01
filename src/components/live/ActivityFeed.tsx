"use client";
import React from "react";
import Badge from "@/components/ui/badge/Badge";
import { ActivityEvent } from "@/context/DataContext";
import { CheckCircleIcon, BoltIcon, AlertIcon, BoxIcon, UserIcon, DollarLineIcon } from "@/icons";

const iconMap: Record<ActivityEvent["icon"], React.ReactNode> = {
  check: <CheckCircleIcon className="size-4" />,
  bolt: <BoltIcon className="size-4" />,
  alert: <AlertIcon className="size-4" />,
  order: <BoxIcon className="size-4" />,
  user: <UserIcon className="size-4" />,
  dollar: <DollarLineIcon className="size-4" />,
};

const colorMap: Record<ActivityEvent["color"], string> = {
  success: "bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500",
  warning: "bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-orange-400",
  error: "bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500",
  info: "bg-blue-light-50 text-blue-light-500 dark:bg-blue-light-500/15 dark:text-blue-light-500",
  primary: "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400",
  light: "bg-gray-100 text-gray-700 dark:bg-white/5 dark:text-gray-300",
};

const ActivityFeed: React.FC<{ events: ActivityEvent[]; title?: string; subtitle?: string; compact?: boolean }> = ({ events, title = "Live Activity", subtitle = "Events streaming in real time", compact = false }) => {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 flex items-center gap-2">
            {title}
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success-400 opacity-75"></span>
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success-500"></span>
            </span>
          </h3>
          {subtitle && (
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
          )}
        </div>
      </div>

      <ul className={`space-y-3 ${compact ? "max-h-[360px]" : "max-h-[480px]"} overflow-y-auto`}>
        {events.map((e, idx) => (
          <li key={e.id} className={`flex items-start gap-3 ${idx === 0 ? "animate-pulse-once" : ""}`}>
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${colorMap[e.color]}`}>
              {iconMap[e.icon]}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                <span className="font-semibold text-gray-800 dark:text-white/90">{e.title}</span>{" "}
                <span>{e.detail}</span>
              </p>
              <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-500">{e.time}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ActivityFeed;
