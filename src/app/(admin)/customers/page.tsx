"use client";
import MetricCards from "@/components/delivery/MetricCard";
import DataTableCard from "@/components/delivery/DataTableCard";
import PageHeader from "@/components/delivery/PageHeader";
import Badge from "@/components/ui/badge/Badge";
import { GroupIcon, UserIcon, ArrowDownIcon, BoltIcon } from "@/icons";
import { useData, Customer, fmtMoney } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";
import { DropdownItem } from "@/components/ui/dropdown/DropdownItem";
import Image from "next/image";

const tierColor = (t: Customer["tier"]) =>
  t === "Platinum"
    ? "info"
    : t === "Gold"
    ? "warning"
    : t === "Silver"
    ? "light"
    : "primary";

export default function CustomersPage() {
  const { customers, toggleCustomerStatus } = useData();
  const toast = useToast();
  const newToday = 342;
  const churned = 864;
  const aov = 124;

  return (
    <>
      <PageHeader
        title="All Customers"
        description="Manage customers, view order history, loyalty tiers, and account status."
      />
      <MetricCards
        items={[
          { label: "Total Customers", value: "128,482", icon: <GroupIcon />, trend: { direction: "up", value: "4.2%" } },
          { label: "New Today", value: newToday.toString(), icon: <UserIcon />, iconBg: "bg-success-50 dark:bg-success-500/15", trend: { direction: "up", value: "8%" } },
          { label: "Churned (30d)", value: churned.toString(), icon: <ArrowDownIcon />, iconBg: "bg-error-50 dark:bg-error-500/15", trend: { direction: "down", value: "2.1%" } },
          { label: "Avg Order Value", value: fmtMoney(aov), icon: <BoltIcon />, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
        ]}
      />
      <div className="mt-6">
        <DataTableCard<Customer>
          title="Customers"
          subtitle="Full customer directory with loyalty tiers and spend history"
          filename="customers"
          searchPlaceholder="Search name, email, phone..."
          columns={[
            {
              key: "name", header: "Customer", render: (c) => (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 overflow-hidden rounded-full">
                    <Image width={40} height={40} src={c.avatar} alt={c.name} />
                  </div>
                  <div>
                    <span className="block font-medium text-gray-800 text-theme-sm dark:text-white/90">{c.name}</span>
                    <span className="block text-gray-500 text-theme-xs dark:text-gray-400">{c.email}</span>
                  </div>
                </div>
              ),
            },
            { key: "phone", header: "Phone" },
            { key: "ordersCount", header: "Orders" },
            { key: "spent", header: "Total Spent", render: (c) => <span className="font-semibold">{fmtMoney(c.spent)}</span> },
            { key: "tier", header: "Tier", render: (c) => (
              <Badge size="sm" color={tierColor(c.tier) as "info" | "warning" | "light" | "primary"}>{c.tier}</Badge>
            )},
            { key: "avgRating", header: "Rating" },
            { key: "status", header: "Status", render: (c) => (
              <Badge size="sm" color={c.status === "Active" ? "success" : "error"}>{c.status}</Badge>
            )},
            { key: "lastOrderAt", header: "Last Order" },
          ]}
          data={customers}
          onDelete={(c) => { toggleCustomerStatus(c.id); /* toggle is used as block/unblock, not delete */ }}
          renderDetail={(c, close) => (
            <div className="px-2 pr-14">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 overflow-hidden rounded-full">
                  <Image width={64} height={64} src={c.avatar} alt={c.name} />
                </div>
                <div>
                  <h4 className="text-2xl font-semibold text-gray-800 dark:text-white/90">{c.name}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{c.email} · {c.phone}</p>
                  <span className="mt-1 inline-block"><Badge size="sm" color={tierColor(c.tier) as "info"|"warning"|"light"|"primary"}>{c.tier} Tier</Badge></span>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-4">
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs text-gray-500">Total Orders</p><p className="text-lg font-bold">{c.ordersCount}</p>
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs text-gray-500">Total Spent</p><p className="text-lg font-bold">{fmtMoney(c.spent)}</p>
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs text-gray-500">Avg Rating</p><p className="text-lg font-bold">{c.avgRating} / 5</p>
                </div>
              </div>
              <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
                Customer since {c.joinedAt}. Last order {c.lastOrderAt}.
              </p>
              <div className="flex justify-end mt-6 gap-3">
                <button onClick={close} className="rounded-lg px-4 py-2.5 text-sm font-medium text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50 dark:ring-gray-700 dark:text-gray-300 dark:hover:bg-gray-800">Close</button>
                <button onClick={() => { toggleCustomerStatus(c.id); toast.success("Status updated", `${c.name} ${c.status === "Active" ? "blocked" : "unblocked"}`); close(); }} className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                  {c.status === "Active" ? "Block Customer" : "Unblock Customer"}
                </button>
              </div>
            </div>
          )}
          rowActions={(c, close) => (
            <>
              <DropdownItem
                onItemClick={() => { toggleCustomerStatus(c.id); toast.success("Status updated", `${c.name} ${c.status === "Active" ? "blocked" : "unblocked"}`); close(); }}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ${c.status === "Active" ? "text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10" : "text-success-600 hover:bg-success-50 dark:hover:bg-success-500/10"}`}
              >
                {c.status === "Active" ? "Block Customer" : "Unblock Customer"}
              </DropdownItem>
              <DropdownItem
                onItemClick={() => { toast.info("Email sent", `Message sent to ${c.email}`); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
              >
                Send Email
              </DropdownItem>
            </>
          )}
        />
      </div>
    </>
  );
}
