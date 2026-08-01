"use client";
import React from "react";
import Badge from "@/components/ui/badge/Badge";
import { ArrowRightIcon, BoxIcon, BoltIcon, CheckCircleIcon, TimeIcon } from "@/icons";

interface Stage {
  label: string;
  count: number;
  color: "primary" | "warning" | "info" | "success" | "error";
  icon: React.ReactNode;
}

const OrderFunnel: React.FC<{ stages: Stage[] }> = ({ stages }) => {
  const max = Math.max(...stages.map((s) => s.count));
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Order Pipeline
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Live order status funnel
          </p>
        </div>
        <Badge color="success" size="sm">
          <span className="relative flex h-2 w-2 mr-1">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success-400 opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-success-500"></span>
          </span>
          Live
        </Badge>
      </div>
      <div className="space-y-3">
        {stages.map((s, i) => {
          const pct = max > 0 ? (s.count / max) * 100 : 0;
          const colorBg: Record<string, string> = {
            primary: "bg-brand-500",
            success: "bg-success-500",
            error: "bg-error-500",
            warning: "bg-warning-500",
            info: "bg-blue-light-500",
          };
          return (
            <React.Fragment key={s.label}>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                  {s.icon}
                </span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {s.label}
                    </span>
                    <span className="text-sm font-bold text-gray-800 dark:text-white/90" suppressHydrationWarning>
                      {s.count.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full dark:bg-gray-800">
                    <div
                      className={`h-2 rounded-full transition-all duration-700 ${colorBg[s.color]}`}
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              </div>
              {i < stages.length - 1 && (
                <div className="ml-5 h-3 border-l-2 border-dashed border-gray-200 dark:border-gray-700"></div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default OrderFunnel;
