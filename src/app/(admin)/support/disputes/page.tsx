"use client";
import PageHeader from "@/components/delivery/PageHeader";
import DataTableCard from "@/components/delivery/DataTableCard";
import MetricCards from "@/components/delivery/MetricCard";
import Badge from "@/components/ui/badge/Badge";
import { DropdownItem } from "@/components/ui/dropdown/DropdownItem";
import { AlertIcon, DollarLineIcon, ChatIcon, TimeIcon } from "@/icons";
import { useData, Dispute } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";

export default function DisputesPage() {
  const { disputes, resolveDispute } = useData();
  const toast = useToast();

  return (
    <>
      <PageHeader
        title="Disputes"
        description="Manage chargebacks, refund disputes, and escalated customer complaints."
      />
      <MetricCards
        items={[
          { label: "Open Disputes", value: disputes.filter((d) => d.status === "Open").length.toString(), icon: <AlertIcon />, iconBg: "bg-error-50 dark:bg-error-500/15" },
          { label: "Disputed Amount", value: "GH₵ 8,420", icon: <DollarLineIcon />, iconBg: "bg-warning-50 dark:bg-warning-500/15" },
          { label: "In Review", value: disputes.filter((d) => d.status === "In Review").length.toString(), icon: <TimeIcon />, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
          { label: "Resolved (Wk)", value: "24", icon: <ChatIcon />, iconBg: "bg-success-50 dark:bg-success-500/15" },
        ]}
      />
      <div className="mt-6">
        <DataTableCard<Dispute>
          title="Open Disputes"
          filename="disputes"
          searchPlaceholder="Search disputes..."
          columns={[
            { key: "caseNo", header: "Case" },
            { key: "customer", header: "Customer" },
            { key: "orderId", header: "Order" },
            { key: "reason", header: "Reason" },
            { key: "amount", header: "Amount", render: (d) => <span className="font-semibold text-error-600">-GH₵ {d.amount}</span> },
            { key: "priority", header: "Severity", render: (d) => <Badge size="sm" color={d.priority === "Critical" ? "error" : "warning"}>{d.priority}</Badge> },
            { key: "owner", header: "Owner" },
            { key: "status", header: "Status", render: (d) => <Badge size="sm" color={d.status === "Resolved" ? "success" : d.status === "Rejected" ? "error" : "warning"}>{d.status}</Badge> },
            { key: "updatedAt", header: "Updated" },
          ]}
          data={disputes}
          rowActions={(d, close) => (
            <>
              <DropdownItem
                onItemClick={() => { resolveDispute(d.id, "Resolved"); toast.success("Dispute resolved", `${d.caseNo} — refund issued`); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-success-600 hover:bg-success-50 dark:hover:bg-success-500/10"
              >
                Resolve & Refund
              </DropdownItem>
              <DropdownItem
                onItemClick={() => { resolveDispute(d.id, "Rejected"); toast.warning("Dispute rejected", d.caseNo); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10"
              >
                Reject Claim
              </DropdownItem>
              <DropdownItem onItemClick={close}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5">
                Contact Customer
              </DropdownItem>
            </>
          )}
        />
      </div>
    </>
  );
}
