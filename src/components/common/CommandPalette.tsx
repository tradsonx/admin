"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BoxIconLine, GroupIcon, FileIcon, BoltIcon, DollarLineIcon,
  PaperPlaneIcon, UserIcon, CheckCircleIcon, ShootingStarIcon,
  AlertIcon, TimeIcon, PlusIcon,
} from "@/icons";
import { useData } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";

interface CommandItem {
  id: string;
  label: string;
  hint?: string;
  group: string;
  icon: React.ReactNode;
  action: () => void;
}

export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const data = useData();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const go = (path: string) => {
    router.push(path);
    onClose();
  };

  const items = useMemo<CommandItem[]>(() => {
    const nav: CommandItem[] = [
      { id: "nav-dash", label: "Go to Dashboard", hint: "/", group: "Navigation", icon: <BoxIconLine />, action: () => go("/") },
      { id: "nav-orders", label: "Go to Orders", hint: "/orders", group: "Navigation", icon: <BoltIcon />, action: () => go("/orders") },
      { id: "nav-orders-live", label: "Live Orders Feed", hint: "/orders", group: "Navigation", icon: <BoltIcon />, action: () => go("/orders") },
      { id: "nav-customers", label: "Go to Customers", hint: "/customers", group: "Navigation", icon: <GroupIcon />, action: () => go("/customers") },
      { id: "nav-reviews", label: "Customer Reviews", hint: "/customers/reviews", group: "Navigation", icon: <ShootingStarIcon />, action: () => go("/customers/reviews") },
      { id: "nav-rest", label: "Go to Restaurants", hint: "/restaurants", group: "Navigation", icon: <FileIcon />, action: () => go("/restaurants") },
      { id: "nav-approvals", label: "Pending Approvals", hint: "/restaurants/approvals", group: "Navigation", icon: <CheckCircleIcon />, action: () => go("/restaurants/approvals") },
      { id: "nav-perf", label: "Restaurant Performance", hint: "/restaurants/performance", group: "Navigation", icon: <ShootingStarIcon />, action: () => go("/restaurants/performance") },
      { id: "nav-fleet", label: "Riders & Fleet", hint: "/delivery", group: "Navigation", icon: <PaperPlaneIcon />, action: () => go("/delivery") },
      { id: "nav-livemap", label: "Live Fleet Map", hint: "/delivery/live", group: "Navigation", icon: <PaperPlaneIcon />, action: () => go("/delivery/live") },
      { id: "nav-zones", label: "Delivery Zones", hint: "/delivery/zones", group: "Navigation", icon: <FileIcon />, action: () => go("/delivery/zones") },
      { id: "nav-transactions", label: "Transactions", hint: "/finance/transactions", group: "Navigation", icon: <DollarLineIcon />, action: () => go("/finance/transactions") },
      { id: "nav-payouts", label: "Payouts", hint: "/finance/payouts", group: "Navigation", icon: <DollarLineIcon />, action: () => go("/finance/payouts") },
      { id: "nav-invoices", label: "Invoices", hint: "/finance/invoices", group: "Navigation", icon: <FileIcon />, action: () => go("/finance/invoices") },
      { id: "nav-promos", label: "Promotions", hint: "/marketing/promotions", group: "Navigation", icon: <BoltIcon />, action: () => go("/marketing/promotions") },
      { id: "nav-campaigns", label: "Campaigns", hint: "/marketing/campaigns", group: "Navigation", icon: <BoltIcon />, action: () => go("/marketing/campaigns") },
      { id: "nav-tickets", label: "Support Tickets", hint: "/support/tickets", group: "Navigation", icon: <AlertIcon />, action: () => go("/support/tickets") },
      { id: "nav-disputes", label: "Disputes", hint: "/support/disputes", group: "Navigation", icon: <AlertIcon />, action: () => go("/support/disputes") },
      { id: "nav-analytics", label: "Analytics", hint: "/analytics", group: "Navigation", icon: <ShootingStarIcon />, action: () => go("/analytics") },
      { id: "nav-reports", label: "Reports", hint: "/reports", group: "Navigation", icon: <FileIcon />, action: () => go("/reports") },
      { id: "nav-settings", label: "Settings", hint: "/settings/general", group: "Navigation", icon: <UserIcon />, action: () => go("/settings/general") },
      { id: "nav-users", label: "Users & Roles", hint: "/settings/users", group: "Navigation", icon: <GroupIcon />, action: () => go("/settings/users") },
      { id: "nav-audit", label: "Audit Log", hint: "/settings/audit", group: "Navigation", icon: <FileIcon />, action: () => go("/settings/audit") },
    ];

    const actions: CommandItem[] = [
      { id: "act-reset", label: "Reset demo data", hint: "clears localStorage", group: "Quick Actions", icon: <TimeIcon />, action: () => { data.resetAll(); toast.success("Demo data reset", "Fresh dataset loaded"); onClose(); } },
      { id: "act-refetch", label: "Refetch data", hint: "force sync", group: "Quick Actions", icon: <BoltIcon />, action: () => { data.refetchAll(); toast.info("Refreshed", "Data is already realtime"); onClose(); } },
      { id: "act-markallread", label: "Mark all notifications as read", group: "Quick Actions", icon: <CheckCircleIcon />, action: () => { data.markAllRead(); toast.success("Notifications cleared", "All marked read"); onClose(); } },
      { id: "act-neworder", label: "Create new order", hint: "/orders", group: "Quick Actions", icon: <PlusIcon />, action: () => { go("/orders"); toast.info("Tip", "Click 'New Order' in the top-right to create an order"); } },
    ];

    // Quick jump to specific recent orders
    const recents: CommandItem[] = data.orders.slice(0, 6).map((o) => ({
      id: `order-${o.id}`,
      label: `${o.orderId} — ${o.customer}`,
      hint: o.restaurant,
      group: "Recent Orders",
      icon: <BoxIconLine />,
      action: () => go("/orders"),
    }));

    const pendingRest = data.restaurants.filter(r => r.status === "Pending Approval").slice(0, 5);
    const pending: CommandItem[] = pendingRest.map(r => ({
      id: `appr-${r.id}`,
      label: `Approve: ${r.name}`,
      hint: r.cuisine,
      group: "Pending Approvals",
      icon: <CheckCircleIcon />,
      action: () => go("/restaurants/approvals"),
    }));

    const openTickets = data.tickets.filter(t => t.status === "Open" || t.status === "In Progress").slice(0, 5);
    const tks: CommandItem[] = openTickets.map(t => ({
      id: `tk-${t.id}`,
      label: `${t.ticketId} — ${t.subject}`,
      hint: t.priority,
      group: "Open Tickets",
      icon: <AlertIcon />,
      action: () => go("/support/tickets"),
    }));

    return [...nav, ...actions, ...recents, ...pending, ...tks];
  }, [data, router, onClose, toast]);

  const filtered = useMemo(() => {
    if (!q.trim()) return items;
    const s = q.toLowerCase();
    return items.filter(i => i.label.toLowerCase().includes(s) || (i.hint || "").toLowerCase().includes(s) || i.group.toLowerCase().includes(s));
  }, [q, items]);

  useEffect(() => {
    if (open) {
      setQ(""); setActive(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => { setActive(0); }, [q]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(a => Math.min(a + 1, filtered.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(a => Math.max(a - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); filtered[active]?.action(); }
    else if (e.key === "Escape") { e.preventDefault(); onClose(); }
  };

  if (!open) return null;

  // Group by group label
  const groups: Record<string, CommandItem[]> = {};
  filtered.forEach(it => { (groups[it.group] ||= []).push(it); });

  return (
    <div className="fixed inset-0 z-[99999] flex items-start justify-center bg-black/40 backdrop-blur-sm pt-24 px-4" onClick={onClose}>
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-gray-100 dark:border-gray-800 px-4 py-3">
          <svg className="fill-gray-400" width="18" height="18" viewBox="0 0 20 20">
            <path fillRule="evenodd" clipRule="evenodd" d="M3.04 9.37C3.04 5.88 5.88 3.04 9.38 3.04c3.5 0 6.33 2.84 6.33 6.33 0 1.5-.52 2.88-1.39 3.97l2.81 2.82c.29.29.29.77 0 1.06-.29.3-.76.3-1.06 0l-2.82-2.82c-1.09.87-2.47 1.39-3.98 1.39-3.5 0-6.33-2.84-6.33-6.33Zm6.34-4.83c-2.67 0-4.83 2.16-4.83 4.83 0 2.67 2.16 4.83 4.83 4.83 2.67 0 4.83-2.16 4.83-4.83 0-2.67-2.16-4.83-4.83-4.83Z" />
          </svg>
          <input
            ref={inputRef}
            value={q}
            onChange={e => setQ(e.target.value)}
            onKeyDown={onKey}
            placeholder="Search pages, orders, restaurants, actions..."
            className="flex-1 bg-transparent text-sm text-gray-800 dark:text-white/90 outline-none placeholder:text-gray-400"
          />
          <span className="rounded border border-gray-200 dark:border-gray-700 px-1.5 py-0.5 text-[10px] text-gray-400">ESC</span>
        </div>
        <div className="max-h-[420px] overflow-y-auto p-2">
          {filtered.length === 0 && (
            <p className="p-6 text-center text-sm text-gray-500">No results for &quot;{q}&quot;</p>
          )}
          {Object.entries(groups).map(([gname, gitems]) => (
            <div key={gname} className="mb-2">
              <p className="px-2 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">{gname}</p>
              {gitems.map(it => {
                const idx = filtered.indexOf(it);
                const isActive = idx === active;
                return (
                  <button
                    key={it.id}
                    onMouseEnter={() => setActive(idx)}
                    onClick={it.action}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${isActive ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300" : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-white/5"}`}
                  >
                    <span className={`flex h-7 w-7 items-center justify-center rounded-md ${isActive ? "bg-brand-500 text-white" : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"}`}>{it.icon}</span>
                    <span className="flex-1">
                      <span className="block font-medium">{it.label}</span>
                      {it.hint && <span className="block text-[11px] text-gray-400">{it.hint}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800 px-4 py-2 text-[11px] text-gray-400">
          <div className="flex items-center gap-3">
            <span><kbd className="rounded border border-gray-200 dark:border-gray-700 px-1">↑↓</kbd> navigate</span>
            <span><kbd className="rounded border border-gray-200 dark:border-gray-700 px-1">↵</kbd> select</span>
          </div>
          <span>UberEats Super Admin</span>
        </div>
      </div>
    </div>
  );
}
