"use client";
import PageHeader from "@/components/delivery/PageHeader";
import DataTableCard from "@/components/delivery/DataTableCard";
import MetricCards from "@/components/delivery/MetricCard";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import Label from "@/components/form/Label";
import { useModal } from "@/hooks/useModal";
import { DropdownItem } from "@/components/ui/dropdown/DropdownItem";
import { DollarLineIcon, CheckCircleIcon, ArrowDownIcon, FileIcon } from "@/icons";
import { useData, Payout, fmtMoney } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";
import { useRbac } from "@/context/RbacContext";
import { useState } from "react";

const REST_NAMES = ["KFC","Papa's Pizza","Chicken Man","Burger King","Shawarma King","Chinese Wok","Pizza Hut","Chicken Republic"];
const ZONES = ["Accra Central","Tema","East Legon","Osu","Spintex","Cantonments"];

export default function PayoutsPage() {
  const { payouts, retryPayout, deletePayout, markPayoutPaid, addPayout } = useData();
  const toast = useToast();
  const { isReadOnly } = useRbac();
  const { isOpen, openModal, closeModal } = useModal();
  const [form, setForm] = useState({
    restaurant: REST_NAMES[0] + " - " + ZONES[0],
    period: "Week 1, Jul 2025",
    orders: 100,
    amount: 15000,
    method: "Bank Transfer" as "Bank Transfer" | "Mobile Money",
  });

  const paid = payouts.filter((p) => p.status === "Paid").reduce((s, p) => s + p.amount, 0);
  const pending = payouts.filter((p) => p.status === "Pending");

  return (
    <>
      <PageHeader
        title="Payouts"
        description="Pay restaurant and rider partners. Track payouts and invoices."
      />
      <MetricCards
        items={[
          { label: "Paid Out (MTD)", value: fmtMoney(paid), icon: <DollarLineIcon />, iconBg: "bg-success-50 dark:bg-success-500/15" },
          { label: "Pending", value: pending.length.toString(), icon: <ArrowDownIcon />, iconBg: "bg-warning-50 dark:bg-warning-500/15" },
          { label: "Failed", value: payouts.filter((p) => p.status === "Failed").length.toString(), icon: <FileIcon />, iconBg: "bg-error-50 dark:bg-error-500/15" },
          { label: "Processed", value: payouts.filter((p) => p.status === "Paid").length.toString(), icon: <CheckCircleIcon />, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
        ]}
      />
      <div className="mt-6">
        <DataTableCard<Payout>
          title="Payouts"
          filename="payouts"
          actionLabel={isReadOnly ? undefined : "New Payout"}
          onAction={openModal}
          searchPlaceholder="Search payouts..."
          columns={[
            { key: "payoutId", header: "Payout ID" },
            { key: "restaurant", header: "Restaurant" },
            { key: "period", header: "Period" },
            { key: "orders", header: "Orders" },
            { key: "amount", header: "Amount", render: (p) => <span className="font-semibold">{fmtMoney(p.amount)}</span> },
            { key: "commission", header: "Commission", render: (p) => fmtMoney(p.commission) },
            { key: "method", header: "Method" },
            { key: "date", header: "Date" },
            { key: "status", header: "Status", render: (p) => <Badge size="sm" color={p.status === "Paid" ? "success" : p.status === "Pending" ? "warning" : "error"}>{p.status}</Badge> },
          ]}
          data={payouts}
          onDelete={(p) => deletePayout(p.id)}
          rowActions={(p, close) => (
            <>
              {p.status !== "Paid" && (
                <DropdownItem onItemClick={() => {
                  const tid = toast.loading("Processing payout", "Contacting bank…");
                  retryPayout(p.id);
                  setTimeout(() => toast.update(tid, { type: "success", title: "Payout sent", message: `${p.payoutId} completed` }), 2000);
                  close();
                }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5">
                  Retry / Pay Now
                </DropdownItem>
              )}
              {p.status !== "Paid" && (
                <DropdownItem onItemClick={() => { markPayoutPaid(p.id); toast.success("Marked paid", p.payoutId); close(); }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-success-600 hover:bg-success-50 dark:hover:bg-success-500/10">
                  Mark as Paid
                </DropdownItem>
              )}
              <DropdownItem onItemClick={() => { toast.info("Invoice downloaded", `${p.payoutId}.pdf`); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5">
                Download Invoice
              </DropdownItem>
            </>
          )}
        />
      </div>

      <Modal isOpen={isOpen} onClose={closeModal} className="max-w-[520px] m-4">
        <div className="p-6">
          <h4 className="mb-1 text-xl font-semibold text-gray-800 dark:text-white/90">Create Payout</h4>
          <p className="mb-5 text-sm text-gray-500 dark:text-gray-400">Initiate a manual payout to a restaurant partner.</p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="md:col-span-2"><Label>Restaurant</Label>
              <select value={form.restaurant} onChange={(e) => setForm({ ...form, restaurant: e.target.value })}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
                {REST_NAMES.flatMap(n => ZONES.map(z => <option key={n+z}>{n} - {z}</option>))}
              </select>
            </div>
            <div><Label>Period</Label>
              <input value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200" />
            </div>
            <div><Label>Orders</Label>
              <input type="number" value={form.orders} onChange={(e) => setForm({ ...form, orders: Number(e.target.value) })}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200" />
            </div>
            <div><Label>Amount (GH₵)</Label>
              <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200" />
            </div>
            <div><Label>Method</Label>
              <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value as "Bank Transfer" | "Mobile Money" })}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
                <option>Bank Transfer</option><option>Mobile Money</option>
              </select>
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button size="sm" variant="outline" onClick={closeModal}>Cancel</Button>
            <Button size="sm" onClick={() => {
              addPayout({ ...form, commission: Math.round(form.amount * 0.22) });
              toast.success("Payout queued", `Payout for ${form.restaurant} will be sent shortly`);
              closeModal();
            }}>Create Payout</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
