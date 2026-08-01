"use client";
import { useState, useMemo } from "react";
import {
  Table, TableBody, TableCell, TableHeader, TableRow,
} from "../ui/table";
import Badge from "../ui/badge/Badge";
import Button from "../ui/button/Button";
import { useData, Order, fmtMoney } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";
import Link from "next/link";

const badgeColor = (status: Order["status"]) =>
  status === "Delivered" ? "success" :
  status === "Pending" ? "warning" :
  status === "Preparing" ? "primary" :
  status === "Out for Delivery" ? "info" : "error";

const STATUSES: Order["status"][] = ["Pending","Preparing","Out for Delivery","Delivered","Cancelled"];

export default function LiveOrders() {
  const { orders } = useData();
  const toast = useToast();
  const [filterOpen, setFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const live = useMemo(() => {
    let rows = orders.slice(0, 12);
    if (statusFilter !== "all") rows = rows.filter(o => o.status === statusFilter);
    return rows.slice(0, 6);
  }, [orders, statusFilter]);

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-3 pt-4 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6">
      <div className="flex flex-col gap-2 mb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 flex items-center gap-2">
            Live Orders
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success-400 opacity-75"></span>
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success-500"></span>
            </span>
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setFilterOpen(v => !v)}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-theme-sm font-medium shadow-theme-xs transition ${
              filterOpen ? "border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
            }`}>
            <svg className="stroke-current fill-white dark:fill-gray-800" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M2.29004 5.90393H17.7067" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M17.7075 14.0961H2.29085" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M12.0826 3.33331C13.5024 3.33331 14.6534 4.48431 14.6534 5.90414C14.6534 7.32398 13.5024 8.47498 12.0826 8.47498C10.6627 8.47498 9.51172 7.32398 9.51172 5.90415C9.51172 4.48432 10.6627 3.33331 12.0826 3.33331Z" strokeWidth="1.5" />
              <path d="M7.91745 11.525C6.49762 11.525 5.34662 12.676 5.34662 14.0959C5.34661 15.5157 6.49762 16.6667 7.91745 16.6667C9.33728 16.6667 10.4883 15.5157 10.4883 14.0959C10.4883 12.676 9.33728 11.525 7.91745 11.525Z" fill="" strokeWidth="1.5" />
            </svg>
            Filter
          </button>
          <Link href="/orders" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-theme-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03]">
            See all
          </Link>
        </div>
      </div>

      {filterOpen && (
        <div className="mb-4 rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800/40">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Status</label>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
                <option value="all">All Status</option>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => { setFilterOpen(false); toast.success("Filters applied", `Showing ${statusFilter === "all" ? "all live" : statusFilter} orders`); }}>Apply</Button>
              <Button size="sm" variant="outline" onClick={() => { setStatusFilter("all"); toast.info("Filters reset", "Showing all live orders"); }}>Reset</Button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-full overflow-x-auto">
        <Table>
          <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
            <TableRow>
              <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">Order</TableCell>
              <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">Customer</TableCell>
              <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">Restaurant</TableCell>
              <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">Items</TableCell>
              <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">Total</TableCell>
              <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">Status</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
            {live.map((o) => (
              <tr key={o.id} className="cursor-pointer hover:bg-gray-50 dark:hover:bg-white/[0.02]" onClick={() => { window.location.href = "/orders"; }}>
                <TableCell className="py-3 font-medium text-gray-800 text-theme-sm dark:text-white/90">{o.orderId}</TableCell>
                <TableCell className="py-3 text-gray-700 text-theme-sm dark:text-gray-300">{o.customer}</TableCell>
                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">{o.restaurant}</TableCell>
                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">{o.items}</TableCell>
                <TableCell className="py-3 font-semibold text-gray-800 text-theme-sm dark:text-white/90">{fmtMoney(o.total)}</TableCell>
                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                  <Badge size="sm" color={badgeColor(o.status) as "success"|"warning"|"primary"|"info"|"error"}>{o.status}</Badge>
                </TableCell>
              </tr>
            ))}
            {live.length === 0 && (
              <tr><td colSpan={6} className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">No orders match this filter.</td></tr>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
