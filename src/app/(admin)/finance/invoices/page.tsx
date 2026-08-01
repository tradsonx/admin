"use client";
import PageHeader from "@/components/delivery/PageHeader";
import DataTableCard, { Column } from "@/components/delivery/DataTableCard";
import MetricCards from "@/components/delivery/MetricCard";
import Badge from "@/components/ui/badge/Badge";
import { FileIcon, CheckCircleIcon, ArrowDownIcon, DollarLineIcon, DownloadIcon } from "@/icons";
import { useData, Invoice, fmtMoney } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";
import { DropdownItem } from "@/components/ui/dropdown/DropdownItem";
import { useRbac } from "@/context/RbacContext";

export default function InvoicesPage() {
  const { invoices, markInvoicePaid } = useData();
  const toast = useToast();
  const { isReadOnly } = useRbac();

  const paid = invoices.filter(i => i.status === "Paid").length;
  const unpaid = invoices.filter(i => i.status !== "Paid").length;
  const totalAmt = invoices.reduce((s, i) => s + i.amount, 0);

  const downloadInvoice = (inv: Invoice) => {
    const headers = ["Invoice #", "Restaurant", "Period", "Amount", "Date", "Status"];
    const rows = [[inv.invoiceNo, inv.restaurant, inv.period, fmtMoney(inv.amount), inv.date, inv.status]];
    const csv = [headers.join(","), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${inv.invoiceNo}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success("Invoice downloaded", `${inv.invoiceNo} saved as CSV`);
  };

  const columns: Column<Invoice>[] = [
    { key: "invoiceNo", header: "Invoice #" },
    { key: "restaurant", header: "Restaurant" },
    { key: "period", header: "Period" },
    { key: "amount", header: "Amount", render: i => fmtMoney(i.amount) },
    { key: "date", header: "Issued" },
    { key: "status", header: "Status", render: i => (
      <Badge size="sm" color={i.status === "Paid" ? "success" : i.status === "Overdue" ? "error" : "warning"}>{i.status}</Badge>
    )},
  ];

  return (
    <>
      <PageHeader title="Invoices" description="Platform commission invoices for restaurant partners." />
      <MetricCards
        items={[
          { label: "Total Invoiced", value: fmtMoney(totalAmt), icon: <DollarLineIcon />, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
          { label: "Paid", value: paid.toString(), icon: <CheckCircleIcon />, iconBg: "bg-success-50 dark:bg-success-500/15" },
          { label: "Unpaid", value: unpaid.toString(), icon: <ArrowDownIcon />, iconBg: "bg-warning-50 dark:bg-warning-500/15" },
          { label: "Total Invoices", value: invoices.length.toString(), icon: <FileIcon /> },
        ]}
      />
      <div className="mt-6">
        <DataTableCard<Invoice>
          title="Invoices"
          filename="invoices"
          searchPlaceholder="Search invoices..."
          columns={columns}
          data={invoices}
          renderDetail={(inv, close) => (
            <div className="px-2">
              <h4 className="mb-1 text-2xl font-semibold text-gray-800 dark:text-white/90">{inv.invoiceNo}</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">Issued {inv.date} · {inv.period}</p>
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Billed to</p>
                  <p className="mt-1 font-medium text-gray-800 dark:text-white/90">{inv.restaurant}</p>
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Status</p>
                  <div className="mt-1"><Badge size="sm" color={inv.status === "Paid" ? "success" : inv.status === "Overdue" ? "error" : "warning"}>{inv.status}</Badge></div>
                </div>
                <div className="col-span-2 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Amount due</p>
                  <p className="mt-1 text-2xl font-bold text-gray-800 dark:text-white/90">{fmtMoney(inv.amount)}</p>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button onClick={() => { downloadInvoice(inv); close(); }} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
                  <DownloadIcon className="size-4" /> Download PDF
                </button>
                {!isReadOnly && inv.status !== "Paid" && (
                  <button onClick={() => { markInvoicePaid(inv.id); toast.success("Invoice marked paid", inv.invoiceNo); close(); }} className="inline-flex items-center gap-2 rounded-lg bg-success-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-success-600">
                    <CheckCircleIcon className="size-4" /> Mark Paid
                  </button>
                )}
              </div>
            </div>
          )}
          rowActions={(inv, close) => (
            <>
              <DropdownItem
                onItemClick={() => { downloadInvoice(inv); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
              >
                <DownloadIcon className="size-4" /> Download PDF
              </DropdownItem>
              {!isReadOnly && inv.status !== "Paid" && (
                <DropdownItem
                  onItemClick={() => { markInvoicePaid(inv.id); toast.success("Invoice marked paid", inv.invoiceNo); close(); }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-success-600 hover:bg-success-50 dark:hover:bg-success-500/10"
                >
                  <CheckCircleIcon className="size-4" /> Mark Paid
                </DropdownItem>
              )}
            </>
          )}
        />
      </div>
    </>
  );
}
