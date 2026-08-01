"use client";
import PageHeader from "@/components/delivery/PageHeader";
import DataTableCard from "@/components/delivery/DataTableCard";
import MetricCards from "@/components/delivery/MetricCard";
import Badge from "@/components/ui/badge/Badge";
import { useData, fmtMoney } from "@/context/DataContext";
import { DollarLineIcon, AlertIcon, CheckCircleIcon, ArrowDownIcon } from "@/icons";
import Image from "next/image";

export default function RefundsPage() {
  const { orders, transactions } = useData();
  const cancelled = orders.filter(o => o.status === "Cancelled");
  const refunds = transactions.filter(t => t.type === "Refund");
  return (
    <>
      <PageHeader title="Refunds & Cancellations" description="Track cancelled orders, issue refunds, and review disputes." />
      <MetricCards
        items={[
          { label: "Cancelled Today", value: cancelled.length.toString(), icon: <AlertIcon />, iconBg: "bg-error-50 dark:bg-error-500/15" },
          { label: "Refunded Amount", value: fmtMoney(refunds.reduce((s,t)=>s+t.amount,0)), icon: <ArrowDownIcon />, iconBg: "bg-warning-50 dark:bg-warning-500/15" },
          { label: "Refund Rate", value: "2.1%", icon: <DollarLineIcon />, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
          { label: "Auto-approved", value: "87%", icon: <CheckCircleIcon />, iconBg: "bg-success-50 dark:bg-success-500/15" },
        ]}
      />
      <div className="mt-6">
        <DataTableCard
          title="Recent Refunds"
          subtitle="All refund transactions processed"
          filename="refunds"
          searchPlaceholder="Search refunds..."
          columns={[
            { key: "txnId", header: "Refund ID" },
            { key: "party", header: "Customer" },
            { key: "amount", header: "Amount", render: t => <span className="font-semibold text-error-600">-{fmtMoney(t.amount)}</span> },
            { key: "method", header: "Method" },
            { key: "date", header: "Date" },
            { key: "status", header: "Status", render: t => (
              <Badge size="sm" color={t.status === "Completed" ? "success" : t.status === "Pending" ? "warning" : "error"}>{t.status}</Badge>
            )},
          ]}
          data={refunds.map((r,i)=>({...r, id: `r-${i}`}))}
        />
      </div>
    </>
  );
}
