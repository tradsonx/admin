import React from "react";
import { Alert } from "@/context/DataContext";
import { AlertIcon, BoltIcon, InfoIcon, CheckCircleIcon } from "@/icons";

const colorMap = {
  critical: {
    bg: "bg-error-50 dark:bg-error-500/10",
    iconBg: "bg-error-100 text-error-600 dark:bg-error-500/20 dark:text-error-400",
    border: "border-error-100 dark:border-error-500/20",
  },
  warning: {
    bg: "bg-warning-50 dark:bg-warning-500/10",
    iconBg: "bg-warning-100 text-warning-600 dark:bg-warning-500/20 dark:text-orange-400",
    border: "border-warning-100 dark:border-warning-500/20",
  },
  info: {
    bg: "bg-brand-50 dark:bg-brand-500/10",
    iconBg: "bg-brand-100 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400",
    border: "border-brand-100 dark:border-brand-500/20",
  },
};

const iconFor = (lvl: Alert["level"]) => {
  if (lvl === "critical") return <AlertIcon className="size-5" />;
  if (lvl === "warning") return <BoltIcon className="size-5" />;
  return <InfoIcon className="size-5" />;
};

const AlertCard: React.FC<{ alerts: Alert[] }> = ({ alerts }) => {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 flex items-center gap-2">
            <AlertIcon className="size-5 text-warning-500" />
            Alerts & Incidents
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Items needing attention
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-error-50 px-2.5 py-1 text-xs font-medium text-error-600 dark:bg-error-500/15 dark:text-error-500">
          {alerts.length} active
        </span>
      </div>

      <div className="space-y-3 max-h-[380px] overflow-y-auto">
        {alerts.length === 0 && (
          <div className="text-center text-sm text-gray-500 py-10 dark:text-gray-400 flex flex-col items-center gap-2">
            <CheckCircleIcon className="size-8 text-success-500" />
            <p>All systems healthy</p>
          </div>
        )}
        {alerts.map((a) => {
          const c = colorMap[a.level];
          return (
            <div
              key={a.id}
              className={`flex items-start gap-3 rounded-xl border ${c.border} ${c.bg} p-3`}
            >
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${c.iconBg}`}>
                {iconFor(a.level)}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {a.title}
                </p>
                <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-400">
                  {a.detail}
                </p>
                <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-500">
                  {a.time}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AlertCard;
