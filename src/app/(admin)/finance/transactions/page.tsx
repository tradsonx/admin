"use client";
import PageHeader from "@/components/delivery/PageHeader";
import DataTableCard, { Column } from "@/components/delivery/DataTableCard";
import MetricCards from "@/components/delivery/MetricCard";
import Badge from "@/components/ui/badge/Badge";
import { DollarLineIcon, ArrowDownIcon, ArrowUpIcon, FileIcon, EyeIcon } from "@/icons";
import { useData, Transaction, fmtMoney } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";
import { DropdownItem } from "@/components/ui/dropdown/DropdownItem";

export default function TransactionsPage() {
  const { transactions } = useData();
  const toast = useToast();
  const inflow = transactions.filter(t => t.direction === "in").reduce((s, t) => s + t.amount, 0);
  const outflow = transactions.filter(t => t.direction === "out").reduce((s, t) => s + t.amount, 0);

  const columns: Column<Transaction & { id: string }>[] = [
    { key: "txnId", header: "Txn ID" },
    { key: "type", header: "Type", render: t => <Badge size="sm" color={t.type === "Payout" ? "error" : t.type === "Refund" ? "warning" : t.type === "Commission" ? "info" : "primary"}>{t.type}</Badge> },
    { key: "party", header: "Party" },
    { key: "amount", header: "Amount", render: t => (
      <span className={`font-semibold ${t.direction === "in" ? "text-success-600" : "text-error-600"}`}>
        {t.direction === "in" ? "+" : "-"}{fmtMoney(t.amount)}
      </span>
    )},
    { key: "method", header: "Method" },
    { key: "date", header: "Date" },
    { key: "status", header: "Status", render: t => <Badge size="sm" color={t.status === "Completed" ? "success" : t.status === "Pending" ? "warning" : "error"}>{t.status}</Badge> },
  ];

  const data = transactions.map((t, i) => ({ ...t, id: `tx-${i}` }));

  return (
    <>
      <PageHeader title="Transactions" description="Full ledger of all money movement on the platform." />
      <MetricCards
        items={[
          { label: "Volume (7d)", value: fmtMoney(inflow + outflow), icon: <DollarLineIcon />, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
          { label: "Inflow", value: fmtMoney(inflow), icon: <ArrowUpIcon />, iconBg: "bg-success-50 dark:bg-success-500/15", trend: { direction: "up", value: "12%" } },
          { label: "Outflow", value: fmtMoney(outflow), icon: <ArrowDownIcon />, iconBg: "bg-error-50 dark:bg-error-500/15" },
          { label: "Failed", value: transactions.filter(t => t.status === "Failed").length.toString(), icon: <FileIcon />, iconBg: "bg-warning-50 dark:bg-warning-500/15" },
        ]}
      />
      <div className="mt-6">
        <DataTableCard
          title="Transaction Ledger"
          filename="transactions"
          searchPlaceholder="Search transactions..."
          columns={columns}
          data={data}
          renderDetail={(t, close) => (
            <div className="px-2">
              <h4 className="mb-1 text-2xl font-semibold text-gray-800 dark:text-white/90">{t.txnId}</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">{t.date} · {t.method}</p>
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Type</p>
                  <p className="mt-1 font-medium text-gray-800 dark:text-white/90">{t.type}</p>
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Counterparty</p>
                  <p className="mt-1 font-medium text-gray-800 dark:text-white/90">{t.party}</p>
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Direction</p>
                  <p className={`mt-1 font-semibold ${t.direction === "in" ? "text-success-600" : "text-error-600"}`}>{t.direction === "in" ? "Inflow" : "Outflow"}</p>
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Status</p>
                  <div className="mt-1"><Badge size="sm" color={t.status === "Completed" ? "success" : t.status === "Pending" ? "warning" : "error"}>{t.status}</Badge></div>
                </div>
                <div className="col-span-2 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Amount</p>
                  <p className={`mt-1 text-2xl font-bold ${t.direction === "in" ? "text-success-600" : "text-error-600"}`}>
                    {t.direction === "in" ? "+" : "-"}{fmtMoney(t.amount)}
                  </p>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button onClick={() => {
                  const csv = ["Txn ID,Type,Party,Amount,Direction,Method,Date,Status", [t.txnId, t.type, t.party, fmtMoney(t.amount), t.direction, t.method, t.date, t.status].map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")].join("\n");
                  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a"); a.href = url; a.download = `${t.txnId}.csv`; a.click();
                  URL.revokeObjectURL(url);
                  toast.success("Receipt downloaded", t.txnId);
                  close();
                }} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
                  <ArrowDownIcon className="size-4" /> Download Receipt
                </button>
              </div>
            </div>
          )}
          rowActions={(t, close) => (
            <DropdownItem
              onItemClick={() => { toast.info("Transaction details", `Viewing ${t.txnId}`); close(); }}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
            >
              <EyeIcon className="size-4" /> View details
            </DropdownItem>
          )}
        />
      </div>
    </>
  );
}
