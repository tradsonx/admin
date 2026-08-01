"use client";
import MetricCards from "@/components/delivery/MetricCard";
import DataTableCard, { Column } from "@/components/delivery/DataTableCard";
import PageHeader from "@/components/delivery/PageHeader";
import OrdersByHourChart from "@/components/delivery/OrdersByHourChart";
import Badge from "@/components/ui/badge/Badge";
import { PaperPlaneIcon, CheckCircleIcon, TimeIcon, BoltIcon, ChatIcon, PlusIcon } from "@/icons";
import { useData, Rider, fmtMoney } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";
import { DropdownItem } from "@/components/ui/dropdown/DropdownItem";
import { useRbac } from "@/context/RbacContext";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import Label from "@/components/form/Label";
import { useModal } from "@/hooks/useModal";
import Image from "next/image";
import { useState } from "react";

const statusColor = (s: Rider["status"]) =>
  s === "On Delivery" ? "info" : s === "Available" ? "success" : s === "Break" ? "warning" : "light";

export default function DeliveryPage() {
  const { riders, sendMessage } = useData();
  const toast = useToast();
  const { isReadOnly } = useRbac();
  const { isOpen: msgOpen, openModal: openMsg, closeModal: closeMsg } = useModal();
  const [msgTarget, setMsgTarget] = useState<Rider | null>(null);
  const [msg, setMsg] = useState("");
  const active = riders.filter(r => r.status !== "Offline").length;
  const onDel = riders.filter(r => r.status === "On Delivery").length;
  const avail = riders.filter(r => r.status === "Available").length;

  const columns: Column<Rider>[] = [
    { key: "name", header: "Rider", render: r => (
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 overflow-hidden rounded-full">
          <Image width={40} height={40} src={r.avatar} alt={r.name} />
        </div>
        <div>
          <span className="block font-medium text-gray-800 dark:text-white/90">{r.name}</span>
          <span className="block text-xs text-gray-500 dark:text-gray-400">{r.vehicle} · {r.phone}</span>
        </div>
      </div>
    )},
    { key: "zone", header: "Zone" },
    { key: "ordersToday", header: "Today" },
    { key: "ordersMonth", header: "This Month" },
    { key: "rating", header: "Rating", render: r => <span className="font-semibold text-warning-600">★ {r.rating}</span> },
    { key: "earningsToday", header: "Today's Earnings", render: r => <span className="font-semibold">{fmtMoney(r.earningsToday)}</span> },
    { key: "eta", header: "ETA" },
    { key: "status", header: "Status", render: r => (
      <Badge size="sm" color={statusColor(r.status) as "info"|"success"|"warning"|"light"}>{r.status}</Badge>
    )},
  ];

  return (
    <>
      <PageHeader
        title="Riders & Fleet"
        description="Track delivery partners, their status, performance, and current assignments."
      />
      <MetricCards
        items={[
          { label: "Active Riders", value: active.toString(), icon: <PaperPlaneIcon />, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
          { label: "On Delivery", value: onDel.toString(), icon: <BoltIcon />, iconBg: "bg-blue-light-50 dark:bg-blue-light-500/15", trend: { direction: "up", value: "6%" } },
          { label: "Available", value: avail.toString(), icon: <CheckCircleIcon />, iconBg: "bg-success-50 dark:bg-success-500/15" },
          { label: "Avg Delivery Time", value: "28 min", icon: <TimeIcon />, iconBg: "bg-warning-50 dark:bg-warning-500/15", trend: { direction: "down", value: "2 min" } },
        ]}
      />
      <div className="mt-6"><OrdersByHourChart /></div>
      <div className="mt-6">
        <DataTableCard<Rider>
          title="Fleet Roster"
          subtitle="All registered delivery partners"
          filename="riders"
          actionLabel={isReadOnly ? undefined : "Add Rider"}
          onAction={() => toast.info("Recruitment portal", "Rider onboarding flow opens in a new tab")}
          searchPlaceholder="Search riders..."
          columns={columns}
          data={riders}
          renderDetail={(r, close) => (
            <div className="px-2">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 overflow-hidden rounded-full">
                  <Image width={64} height={64} src={r.avatar} alt={r.name} />
                </div>
                <div>
                  <h4 className="text-2xl font-semibold text-gray-800 dark:text-white/90">{r.name}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{r.vehicle} · {r.phone}</p>
                  <div className="mt-2"><Badge size="sm" color={statusColor(r.status) as "info"|"success"|"warning"|"light"}>{r.status}</Badge></div>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Zone</p>
                  <p className="mt-1 font-medium">{r.zone}</p>
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">ETA</p>
                  <p className="mt-1 font-medium">{r.eta || "—"}</p>
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Today</p>
                  <p className="mt-1 font-medium">{r.ordersToday} orders · {fmtMoney(r.earningsToday)}</p>
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Rating</p>
                  <p className="mt-1 font-medium text-warning-600">★ {r.rating}</p>
                </div>
              </div>
              {!isReadOnly && (
                <div className="mt-6 flex justify-end gap-3">
                  <Button size="sm" variant="outline" onClick={() => { setMsgTarget(r); setMsg(""); openMsg(); close(); }} startIcon={<ChatIcon className="size-4" />}>Message Rider</Button>
                </div>
              )}
            </div>
          )}
          rowActions={(r, close) => !isReadOnly ? (
            <>
              <DropdownItem
                onItemClick={() => { setMsgTarget(r); setMsg(""); openMsg(); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
              >
                <ChatIcon className="size-4" /> Message rider
              </DropdownItem>
              <DropdownItem
                onItemClick={() => { sendMessage(r.name, "rider", "Order assignment"); toast.success("Order reassigned", `${r.name} notified`); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
              >
                <BoltIcon className="size-4" /> Assign next order
              </DropdownItem>
            </>
          ) : undefined}
        />
      </div>

      {/* Message Rider Modal */}
      <Modal isOpen={msgOpen} onClose={closeMsg} className="max-w-[460px] m-4">
        <div className="p-6">
          <h4 className="mb-1 text-xl font-semibold text-gray-800 dark:text-white/90">Message Rider</h4>
          <p className="mb-5 text-sm text-gray-500 dark:text-gray-400">{msgTarget ? `Sending to ${msgTarget.name}` : ""}</p>
          <div>
            <Label>Message</Label>
            <textarea value={msg} onChange={e => setMsg(e.target.value)} rows={4} placeholder="Type a message..." className="w-full rounded-lg border border-gray-200 bg-white p-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200" />
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button size="sm" variant="outline" onClick={closeMsg}>Cancel</Button>
            <Button size="sm" onClick={() => {
              if (!msg.trim()) { toast.error("Empty message", "Type something first"); return; }
              sendMessage(msgTarget?.name || "rider", "rider", msg.slice(0, 40));
              toast.success("Message sent", `Push notification delivered to ${msgTarget?.name}`);
              setMsg(""); closeMsg();
            }} startIcon={<PaperPlaneIcon className="size-4" />}>Send</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
