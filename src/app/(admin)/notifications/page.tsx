"use client";
import PageHeader from "@/components/delivery/PageHeader";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { BellIcon, CheckCircleIcon, AlertIcon, InfoIcon, BoltIcon } from "@/icons";
import { useData } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";

const typeIcon = (t: string) => {
  if (t === "delivery") return <BoltIcon className="size-5" />;
  if (t === "payment") return <AlertIcon className="size-5" />;
  if (t === "restaurant" || t === "rider" || t === "order") return <CheckCircleIcon className="size-5" />;
  if (t === "support") return <AlertIcon className="size-5" />;
  return <InfoIcon className="size-5" />;
};

const iconBg = (c: string) => {
  if (c === "success") return "bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500";
  if (c === "error") return "bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500";
  if (c === "warning") return "bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-orange-400";
  if (c === "info") return "bg-blue-light-50 text-blue-light-500 dark:bg-blue-light-500/15 dark:text-blue-light-500";
  return "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400";
};

export default function NotificationsPage() {
  const { notifications, markAllRead } = useData();
  const toast = useToast();
  const unread = notifications.filter(n => n.unread).length;

  return (
    <>
      <PageHeader
        title="Notifications"
        description="System alerts, order events, payment notifications, and operational updates."
      />

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 py-4 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              All Notifications
              {unread > 0 && (
                <span className="ml-2 inline-block"><Badge color="error" size="sm">{unread} unread</Badge></span>
              )}
            </h3>
          </div>
          <Button size="sm" variant="outline" onClick={() => { markAllRead(); toast.info("Notifications cleared", "All notifications marked as read"); }}>
            Mark all as read
          </Button>
        </div>

        <ul className="flex flex-col">
          {notifications.map((n) => (
            <li
              key={n.id}
              className={`flex gap-4 p-4 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-white/[0.02] rounded-lg ${
                n.unread ? "bg-brand-50/40 dark:bg-brand-500/5" : ""
              }`}
            >
              <span className={`flex items-center justify-center w-11 h-11 rounded-full shrink-0 ${iconBg(n.color)}`}>
                {typeIcon(n.type)}
              </span>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      <span className="font-semibold text-gray-800 dark:text-white/90">
                        {n.title}
                      </span>{" "}
                      — {n.message}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Badge size="sm" color={n.color as "success" | "warning" | "error" | "info" | "primary"}>
                        {n.type.toUpperCase()}
                      </Badge>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {n.time}
                      </span>
                    </div>
                  </div>
                  {n.unread && (
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-brand-500 mt-1.5"></span>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
