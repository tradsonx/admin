"use client";
import PageHeader from "@/components/delivery/PageHeader";
import DataTableCard, { Column } from "@/components/delivery/DataTableCard";
import MetricCards from "@/components/delivery/MetricCard";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import Label from "@/components/form/Label";
import { useModal } from "@/hooks/useModal";
import { BoltIcon, GroupIcon, DollarLineIcon, CheckCircleIcon, PlusIcon, CloseLineIcon, CheckLineIcon, TrashBinIcon } from "@/icons";
import { useData, Campaign, fmtMoney } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";
import { DropdownItem } from "@/components/ui/dropdown/DropdownItem";
import { useRbac } from "@/context/RbacContext";
import { useState } from "react";

const CHANNELS = ["Push", "Email", "SMS", "In-app", "Push + Email", "SMS + Push"];

export default function CampaignsPage() {
  const { campaigns, toggleCampaignStatus, deleteCampaign, createCampaign } = useData();
  const toast = useToast();
  const { isReadOnly } = useRbac();
  const { isOpen: creating, openModal: startCreate, closeModal: closeCreate } = useModal();
  const [form, setForm] = useState({ name: "", channel: "Push", discount: "10%", budget: 5000, startDate: "2025-08-01", endDate: "2025-08-31" });

  const active = campaigns.filter(c => c.status === "Active").length;
  const reach = campaigns.reduce((s, c) => s + c.reach, 0);
  const redeemed = campaigns.reduce((s, c) => s + c.redeemed, 0);
  const rate = campaigns.length ? ((redeemed / Math.max(reach, 1)) * 100).toFixed(1) : "0";

  const columns: Column<Campaign>[] = [
    { key: "name", header: "Campaign" },
    { key: "channel", header: "Channel" },
    { key: "reach", header: "Reach", render: c => c.reach.toLocaleString() },
    { key: "redeemed", header: "Redemptions", render: c => c.redeemed.toLocaleString() },
    { key: "discount", header: "Offer" },
    { key: "budget", header: "Budget", render: c => fmtMoney(c.budget ?? 0) },
    { key: "startDate", header: "Start" },
    { key: "endDate", header: "End" },
    { key: "status", header: "Status", render: c => <Badge size="sm" color={c.status === "Active" ? "success" : c.status === "Scheduled" ? "warning" : c.status === "Draft" ? "light" : "light"}>{c.status}</Badge> },
  ];

  return (
    <>
      <PageHeader title="Campaigns" description="Launch and track multi-channel marketing campaigns." />
      <MetricCards
        items={[
          { label: "Active Campaigns", value: active.toString(), icon: <BoltIcon />, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
          { label: "Total Reach", value: `${(reach / 1000).toFixed(0)}K`, icon: <GroupIcon />, iconBg: "bg-blue-light-50 dark:bg-blue-light-500/15" },
          { label: "Redemptions", value: redeemed.toLocaleString(), icon: <CheckCircleIcon />, iconBg: "bg-success-50 dark:bg-success-500/15" },
          { label: "Redemption Rate", value: `${rate}%`, icon: <DollarLineIcon />, iconBg: "bg-warning-50 dark:bg-warning-500/15" },
        ]}
      />
      <div className="mt-6">
        <DataTableCard<Campaign>
          title="Campaigns"
          actionLabel={isReadOnly ? undefined : "New Campaign"}
          onAction={startCreate}
          filename="campaigns"
          columns={columns}
          data={campaigns}
          renderDetail={(c, close) => (
            <div className="px-2">
              <h4 className="mb-1 text-2xl font-semibold text-gray-800 dark:text-white/90">{c.name}</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">{c.channel} · {c.startDate} → {c.endDate}</p>
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Reach</p>
                  <p className="mt-1 text-xl font-bold text-gray-800 dark:text-white/90">{c.reach.toLocaleString()}</p>
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Redemptions</p>
                  <p className="mt-1 text-xl font-bold text-gray-800 dark:text-white/90">{c.redeemed.toLocaleString()}</p>
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Offer</p>
                  <p className="mt-1 font-medium text-gray-800 dark:text-white/90">{c.discount}</p>
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Status</p>
                  <div className="mt-1"><Badge size="sm" color={c.status === "Active" ? "success" : c.status === "Scheduled" ? "warning" : "light"}>{c.status}</Badge></div>
                </div>
              </div>
              {!isReadOnly && (
                <div className="mt-6 flex justify-end gap-3">
                  <button onClick={() => { toggleCampaignStatus(c.id); toast.success(c.status === "Active" ? "Campaign paused" : "Campaign activated", c.name); close(); }} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
                    {c.status === "Active" ? <><CloseLineIcon className="size-4" /> Pause</> : <><CheckLineIcon className="size-4" /> Activate</>}
                  </button>
                </div>
              )}
            </div>
          )}
          rowActions={(c, close) => !isReadOnly ? (
            <>
              <DropdownItem
                onItemClick={() => { toggleCampaignStatus(c.id); toast.success(c.status === "Active" ? "Campaign paused" : "Campaign activated", c.name); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
              >
                {c.status === "Active" ? <><CloseLineIcon className="size-4" /> Pause</> : <><CheckLineIcon className="size-4" /> Activate</>}
              </DropdownItem>
              <DropdownItem
                onItemClick={() => { deleteCampaign(c.id); toast.success("Campaign deleted", c.name); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10"
              >
                <TrashBinIcon className="size-4" /> Delete
              </DropdownItem>
            </>
          ) : undefined}
          onDelete={(c) => { deleteCampaign(c.id); toast.success("Campaign deleted", c.name); }}
        />
      </div>

      {/* New Campaign Modal */}
      <Modal isOpen={creating} onClose={closeCreate} className="max-w-[500px] m-4">
        <div className="p-6">
          <h4 className="mb-1 text-xl font-semibold text-gray-800 dark:text-white/90">Launch Campaign</h4>
          <p className="mb-5 text-sm text-gray-500 dark:text-gray-400">Set up a new multi-channel campaign.</p>
          <div className="space-y-4">
            <div>
              <Label>Campaign Name</Label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Free Delivery August" className="h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200" />
            </div>
            <div>
              <Label>Channel</Label>
              <select value={form.channel} onChange={e => setForm({ ...form, channel: e.target.value })} className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
                {CHANNELS.map(ch => <option key={ch}>{ch}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Offer</Label>
                <input value={form.discount} onChange={e => setForm({ ...form, discount: e.target.value })} className="h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200" />
              </div>
              <div>
                <Label>Budget (GH₵)</Label>
                <input type="number" value={form.budget} onChange={e => setForm({ ...form, budget: Number(e.target.value) })} className="h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Start</Label>
                <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} className="h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200" />
              </div>
              <div>
                <Label>End</Label>
                <input type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} className="h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200" />
              </div>
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button size="sm" variant="outline" onClick={closeCreate}>Cancel</Button>
            <Button size="sm" onClick={() => {
              if (!form.name.trim()) { toast.error("Name required", "Enter a campaign name"); return; }
              createCampaign(form);
              toast.success("Campaign created", `${form.name} scheduled to launch ${form.startDate}`);
              setForm({ name: "", channel: "Push", discount: "10%", budget: 5000, startDate: "2025-08-01", endDate: "2025-08-31" });
              closeCreate();
            }}>Launch</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
