import React from "react";

export interface LeaderboardRow {
  rank: number;
  name: string;
  sub?: string;
  metric: string;
  trend?: "up" | "down" | "flat";
  value?: string;
  avatar?: string;
}

const medalColor = (r: number) =>
  r === 1
    ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400"
    : r === 2
    ? "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200"
    : r === 3
    ? "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400"
    : "bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-400";

const Leaderboard: React.FC<{
  title: string;
  subtitle?: string;
  rows: LeaderboardRow[];
  metricLabel?: string;
}> = ({ title, subtitle, rows, metricLabel }) => {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
          )}
        </div>
      </div>

      <ul className="divide-y divide-gray-100 dark:divide-gray-800">
        {rows.map((r) => (
          <li key={r.name + r.rank} className="flex items-center gap-3 py-3">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${medalColor(r.rank)}`}
            >
              {r.rank}
            </span>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium text-gray-800 dark:text-white/90">
                {r.name}
              </p>
              {r.sub && (
                <p className="truncate text-xs text-gray-500 dark:text-gray-400">{r.sub}</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800 dark:text-white/90">
                {r.metric}
              </p>
              {metricLabel && (
                <p className="text-[11px] text-gray-500 dark:text-gray-400">{metricLabel}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Leaderboard;
