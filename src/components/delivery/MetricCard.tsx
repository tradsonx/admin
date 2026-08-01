"use client";
import React from "react";
import Badge from "../ui/badge/Badge";
import {
  ArrowUpIcon,
  ArrowDownIcon,
} from "@/icons";

interface MetricCardItem {
  label: string;
  value: string;
  icon: React.ReactNode;
  trend?: { direction: "up" | "down"; value: string };
  iconBg?: string;
}

interface MetricCardProps {
  items: MetricCardItem[];
}

const MetricCards: React.FC<MetricCardProps> = ({ items }) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
      {items.map((item, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6"
        >
          <div
            className={`flex items-center justify-center w-12 h-12 rounded-xl ${
              item.iconBg || "bg-gray-100 dark:bg-gray-800"
            }`}
          >
            <div className="text-gray-800 size-6 dark:text-white/90">
              {item.icon}
            </div>
          </div>

          <div className="flex items-end justify-between mt-5">
            <div>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {item.label}
              </span>
              <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90" suppressHydrationWarning>
                {item.value}
              </h4>
            </div>
            {item.trend && (
              <Badge color={item.trend.direction === "up" ? "success" : "error"}>
                {item.trend.direction === "up" ? (
                  <ArrowUpIcon />
                ) : (
                  <ArrowDownIcon className="text-error-500" />
                )}
                {item.trend.value}
              </Badge>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MetricCards;
