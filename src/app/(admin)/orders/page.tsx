"use client";
import MetricCards from "@/components/delivery/MetricCard";
import DataTableCard, { Column } from "@/components/delivery/DataTableCard";
import PageHeader from "@/components/delivery/PageHeader";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import Label from "@/components/form/Label";
import { useModal } from "@/hooks/useModal";
import { DropdownItem } from "@/components/ui/dropdown/DropdownItem";
import { BoxIconLine, TimeIcon, CheckCircleIcon, BoltIcon } from "@/icons";
import { useData, Order, OrderStatus, fmtMoney } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";
import { useRbac } from "@/context/RbacContext";
import Image from "next/image";
import { useState } from "react";

const badgeColor = (s: OrderStatus) =>
  s === "Delivered"
    ? "success"
    : s === "Pending"
    ? "warning"
    : s === "Preparing"
    ? "primary"
    : s === "Out for Delivery"
    ? "info"
    : "error";

const STATUS_COLORS = {
  Delivered: "success",
  Pending: "warning",
  Preparing: "primary",
  "Out for Delivery": "info",
  Cancelled: "error",
} as const;

export default function OrdersPage() {
  const { orders, updateOrderStatus, createOrder } = useData();
  const toast = useToast();
  const { isReadOnly } = useRbac();

  // New order modal
  const { isOpen: creating, openModal: startCreate, closeModal: closeCreate } = useModal();
  const [form, setForm] = useState({ customer: "", restaurant: "", total: 100 });

  const pending = orders.filter((o) => o.status === "Pending").length;
  const out = orders.filter((o) => o.status === "Out for Delivery").length;
  const delivered = orders.filter((o) => o.status === "Delivered").length;
  const cancelled = orders.filter((o) => o.status === "Cancelled").length;

  const columns: Column<Order>[] = [
    {
      key: "orderId",
      header: "Order",
      render: (o) => (
        <div>
          <span className="font-semibold text-gray-800 dark:text-white/90">{o.orderId}</span>
          <p className="text-xs text-gray-500 dark:text-gray-400">{o.placedAt}</p>
        </div>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      render: (o) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 overflow-hidden rounded-full">
            <Image width={32} height={32} src={o.customerAvatar} alt={o.customer} />
          </div>
          <span className="text-gray-700 dark:text-gray-300">{o.customer}</span>
        </div>
      ),
    },
    { key: "restaurant", header: "Restaurant" },
    {
      key: "items",
      header: "Items",
      render: (o) => (
        <span>
          {o.items}
          <span className="ml-1 text-xs text-gray-500">({o.itemCount})</span>
        </span>
      ),
    },
    { key: "total", header: "Total", render: (o) => <span className="font-semibold">{fmtMoney(o.total)}</span> },
    { key: "paymentMethod", header: "Payment" },
    { key: "eta", header: "ETA" },
    { key: "zone", header: "Zone" },
    {
      key: "status",
      header: "Status",
      render: (o) => (
        <Badge size="sm" color={badgeColor(o.status) as "success" | "warning" | "primary" | "info" | "error"}>
          {o.status}
        </Badge>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="All Orders"
        description="View, filter and manage every order across the platform."
      />

      <MetricCards
        items={[
          { label: "Total Orders Today", value: orders.length.toLocaleString(), icon: <BoxIconLine />, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
          { label: "Pending", value: pending.toString(), icon: <TimeIcon />, iconBg: "bg-warning-50 dark:bg-warning-500/15" },
          { label: "Out for Delivery", value: out.toString(), icon: <BoltIcon />, iconBg: "bg-blue-light-50 dark:bg-blue-light-500/15" },
          { label: "Delivered", value: delivered.toString(), icon: <CheckCircleIcon />, iconBg: "bg-success-50 dark:bg-success-500/15", trend: { direction: "up", value: "9%" } },
        ]}
      />

      <div className="mt-6">
        <DataTableCard<Order>
          title="Orders"
          subtitle="Real-time feed of every order placed on the platform"
          actionLabel={isReadOnly ? undefined : "New Order"}
          onAction={startCreate}
          {...({"data-new-order": "true"} as any)}
          filename="orders"
          searchPlaceholder="Search order ID, customer, restaurant..."
          columns={columns}
          data={orders}
          renderDetail={(o, close) => (
            <OrderDetail order={o} onClose={close} onStatusChange={(s) => { updateOrderStatus(o.id, s); toast.success("Order updated", `${o.orderId} → ${s}`); }} />
          )}
          rowActions={(o, close) => (
            <>
              <DropdownItem
                onItemClick={() => { updateOrderStatus(o.id, "Delivered"); toast.success("Order marked delivered", o.orderId); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-success-600 hover:bg-success-50 dark:hover:bg-success-500/10"
              >
                Mark Delivered
              </DropdownItem>
              <DropdownItem
                onItemClick={() => { updateOrderStatus(o.id, "Cancelled"); toast.warning("Order cancelled", o.orderId); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10"
              >
                Cancel Order
              </DropdownItem>
              <DropdownItem
                onItemClick={() => {
                  const oid = o.orderId.replace(/[^\w-]/g, "");
                  const rows = [[o.orderId, o.customer, o.restaurant, o.items, fmtMoney(o.total), o.paymentMethod, o.zone, o.status]];
                  const csv = ["Order,Customer,Restaurant,Items,Total,Payment,Zone,Status", ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(","))].join("\n");
                  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url; a.download = `order-${oid}.csv`; a.click();
                  URL.revokeObjectURL(url);
                  toast.info("Order exported", `${o.orderId} downloaded as CSV`);
                  close();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
              >
                Print / Export
              </DropdownItem>
            </>
          )}
        />
      </div>

      {/* New Order Modal */}
      <Modal isOpen={creating} onClose={closeCreate} className="max-w-[500px] m-4">
        <div className="p-6">
          <h4 className="mb-1 text-xl font-semibold text-gray-800 dark:text-white/90">Create Manual Order</h4>
          <p className="mb-5 text-sm text-gray-500 dark:text-gray-400">Add a telephone or in-person order to the system.</p>
          <div className="space-y-4">
            <div>
              <Label>Customer Name</Label>
              <input
                value={form.customer}
                onChange={(e) => setForm({ ...form, customer: e.target.value })}
                placeholder="e.g. Ama Kofi"
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
              />
            </div>
            <div>
              <Label>Restaurant</Label>
              <input
                value={form.restaurant}
                onChange={(e) => setForm({ ...form, restaurant: e.target.value })}
                placeholder="e.g. KFC - Osu"
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
              />
            </div>
            <div>
              <Label>Total (GH₵)</Label>
              <input
                type="number"
                value={form.total}
                onChange={(e) => setForm({ ...form, total: Number(e.target.value) })}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button size="sm" variant="outline" onClick={closeCreate}>Cancel</Button>
            <Button size="sm" onClick={() => {
              if (!form.customer.trim() || !form.restaurant.trim()) {
                toast.error("Missing fields", "Please enter customer and restaurant");
                return;
              }
              createOrder(form);
              toast.success("Order created", `Manual order for ${form.customer} added to queue`);
              setForm({ customer: "", restaurant: "", total: 100 });
              closeCreate();
            }}>Create</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

function OrderDetail({
  order,
  onClose,
  onStatusChange,
}: {
  order: Order;
  onClose: () => void;
  onStatusChange: (s: OrderStatus) => void;
}) {
  const statuses: OrderStatus[] = ["Pending", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];
  return (
    <div>
      <div className="px-2 pr-14">
        <h4 className="mb-1 text-2xl font-semibold text-gray-800 dark:text-white/90">
          Order {order.orderId}
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">Placed {order.placedAt}</p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 px-2">
        <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
          <p className="mb-3 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">Customer</p>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 overflow-hidden rounded-full">
              <Image width={40} height={40} src={order.customerAvatar} alt={order.customer} />
            </div>
            <div>
              <p className="font-medium text-gray-800 dark:text-white/90">{order.customer}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{order.zone}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
          <p className="mb-3 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">Rider</p>
          <div className="flex items-center gap-3">
            {order.rider !== "—" ? (
              <>
                <div className="w-10 h-10 overflow-hidden rounded-full">
                  <Image width={40} height={40} src={order.riderAvatar} alt={order.rider} />
                </div>
                <div>
                  <p className="font-medium text-gray-800 dark:text-white/90">{order.rider}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">ETA {order.eta}</p>
                </div>
              </>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">Not yet assigned</p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800 md:col-span-2">
          <p className="mb-3 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">Items</p>
          <p className="text-sm text-gray-700 dark:text-gray-300">{order.items}</p>
          <div className="mt-3 flex justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
            <span className="text-sm text-gray-500 dark:text-gray-400">{order.itemCount} items · {order.paymentMethod}</span>
            <span className="text-lg font-bold text-gray-800 dark:text-white/90">{fmtMoney(order.total)}</span>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800 md:col-span-2">
          <p className="mb-3 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">Change Status</p>
          <div className="flex flex-wrap gap-2">
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => onStatusChange(s)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  order.status === s
                    ? "border-brand-500 bg-brand-500 text-white"
                    : "border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 px-2 mt-6 lg:justify-end">
        <Button size="sm" variant="outline" onClick={onClose}>Close</Button>
        <Button size="sm" onClick={onClose}>Done</Button>
      </div>
    </div>
  );
}
