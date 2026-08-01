"use client";
import MetricCards from "@/components/delivery/MetricCard";
import DataTableCard from "@/components/delivery/DataTableCard";
import PageHeader from "@/components/delivery/PageHeader";
import DailyTarget from "@/components/delivery/DailyTarget";
import OrdersByHourChart from "@/components/delivery/OrdersByHourChart";
import RevenueOrdersChart from "@/components/delivery/RevenueOrdersChart";
import Badge from "@/components/ui/badge/Badge";
import { DollarLineIcon, FileIcon, CheckCircleIcon, ArrowDownIcon } from "@/icons";
import { useData, fmtMoney } from "@/context/DataContext";

export default function ReportsPage() {
  const { payouts, transactions } = useData();
  const paid = payouts.filter(p => p.status === "Paid");
  const paidTotal = paid.reduce((s,p)=>s+p.amount,0);
  const commissions = paid.reduce((s,p)=>s+p.commission,0);
  const refunds = transactions.filter(t => t.type === "Refund").reduce((s,t)=>s+t.amount,0);

  return (
    <>
      <PageHeader title="Reports" description="Financial reports, payout history, commissions, and settlements." />
      <MetricCards
        items={[
          { label: "Revenue (MTD)", value: fmtMoney(1840000), icon: <DollarLineIcon />, trend: { direction: "up", value: "18.2%" }, iconBg: "bg-success-50 dark:bg-success-500/15" },
          { label: "Payouts Processed", value: fmtMoney(paidTotal), icon: <CheckCircleIcon />, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
          { label: "Commission Earned", value: fmtMoney(commissions + 420000), icon: <FileIcon />, iconBg: "bg-warning-50 dark:bg-warning-500/15", trend: { direction: "up", value: "15%" } },
          { label: "Refunds", value: fmtMoney(refunds), icon: <ArrowDownIcon />, iconBg: "bg-error-50 dark:bg-error-500/15", trend: { direction: "down", value: "4.1%" } },
        ]}
      />

      <div className="grid grid-cols-12 gap-4 md:gap-6 mt-6">
        <div className="col-span-12 xl:col-span-5"><DailyTarget /></div>
        <div className="col-span-12 xl:col-span-7"><OrdersByHourChart /></div>
        <div className="col-span-12"><RevenueOrdersChart /></div>
      </div>

      <div className="mt-6">
        <DataTableCard
          title="Recent Payouts"
          subtitle="Payment history to restaurant partners"
          actionLabel="Export CSV"
          filename="reports-payouts"
          searchPlaceholder="Search payouts..."
          columns={[
            { key: "payoutId", header: "Payout ID" },
            { key: "restaurant", header: "Restaurant" },
            { key: "period", header: "Period" },
            { key: "orders", header: "Orders" },
            { key: "amount", header: "Amount", render: p => fmtMoney(p.amount) },
            { key: "commission", header: "Commission", render: p => fmtMoney(p.commission) },
            { key: "date", header: "Date" },
            { key: "status", header: "Status", render: p => (
              <Badge size="sm" color={p.status==="Paid"?"success":p.status==="Pending"?"warning":"error"}>{p.status}</Badge>
            )},
          ]}
          data={payouts}
        />
      </div>
    </>
  );
}
