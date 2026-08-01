"use client";
import PageHeader from "@/components/delivery/PageHeader";
import MetricCards from "@/components/delivery/MetricCard";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import Label from "@/components/form/Label";
import { useModal } from "@/hooks/useModal";
import { useData, Promotion } from "@/context/DataContext";
import { useRbac } from "@/context/RbacContext";
import {
  BoltIcon,
  CheckCircleIcon,
  DollarLineIcon,
  GroupIcon,
  PlusIcon,
} from "@/icons";
import { useState, useRef } from "react";

function PromoCard({
  p,
  onToggle,
  disabled,
}: {
  p: Promotion;
  onToggle: (id: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-500">
            Promo Code
          </p>
          <h3 className="mt-1 text-2xl font-bold text-gray-800 dark:text-white/90">
            {p.code}
          </h3>
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
            {p.type} · {p.value} off · Min order GH₵{p.minOrder}
          </p>
        </div>
        <Badge
          color={
            p.status === "Active"
              ? "success"
              : p.status === "Scheduled"
              ? "warning"
              : "light"
          }
          size="sm"
        >
          {p.status}
        </Badge>
      </div>
      <div className="mt-5">
        <div className="mb-1 flex justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>
            Usage {p.usage.toLocaleString()} / {p.maxUsage.toLocaleString()}
          </span>
          <span>{Math.round((p.usage / p.maxUsage) * 100)}%</span>
        </div>
        <div className="h-2 w-full bg-gray-100 rounded-full dark:bg-gray-800">
          <div
            className="h-2 rounded-full bg-brand-500 transition-all"
            style={{ width: `${Math.min(100, (p.usage / p.maxUsage) * 100)}%` }}
          ></div>
        </div>
      </div>
      <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
        Valid {p.startsAt} → {p.endsAt}
      </p>
      {!disabled && (
        <div className="mt-4 flex items-center justify-end gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
          <button
            onClick={() => onToggle(p.id)}
            className={`text-xs font-medium rounded-md px-3 py-1.5 transition ${
              p.status === "Active"
                ? "text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10"
                : "text-success-600 hover:bg-success-50 dark:hover:bg-success-500/10"
            }`}
          >
            {p.status === "Active" ? "Pause" : "Activate"}
          </button>
        </div>
      )}
    </div>
  );
}

export default function PromotionsPage() {
  const { promotions, createPromo, togglePromoStatus } = useData();
  const { isReadOnly } = useRbac();
  const { isOpen, openModal, closeModal } = useModal();
  const formRef = useRef<HTMLFormElement>(null);

  const handleCreate = () => {
    const f = formRef.current;
    if (!f) return;
    const fd = new FormData(f);
    const code =
      String(fd.get("code") || "").trim() ||
      "NEW" + Math.floor(Math.random() * 9999);
    const type = (String(fd.get("type") || "Percentage") ||
      "Percentage") as Promotion["type"];
    const value = String(fd.get("value") || "10%") || "10%";
    const minOrder = Number(fd.get("minOrder") || 50);
    const maxUsage = Number(fd.get("maxUsage") || 1000);
    createPromo({
      code,
      type,
      value,
      minOrder,
      maxUsage,
      startsAt: new Date().toISOString().slice(0, 10),
      endsAt: "2025-12-31",
      status: "Active",
    });
    f.reset();
    closeModal();
  };

  const inputCls =
    "h-11 w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30";

  const active = promotions.filter((p) => p.status === "Active").length;
  const redeemed = promotions.reduce((s, p) => s + p.usage, 0);
  return (
    <>
      <PageHeader
        title="Promotions"
        description="Create and manage marketing promotions, offers and campaigns."
      />
      <MetricCards
        items={[
          {
            label: "Active Promos",
            value: active.toString(),
            icon: <BoltIcon />,
            iconBg: "bg-brand-50 dark:bg-brand-500/15",
          },
          {
            label: "Total Redemptions",
            value: redeemed.toLocaleString(),
            icon: <CheckCircleIcon />,
            iconBg: "bg-success-50 dark:bg-success-500/15",
          },
          {
            label: "Discount Given",
            value: "GH₵ 42.8K",
            icon: <DollarLineIcon />,
            iconBg: "bg-warning-50 dark:bg-warning-500/15",
          },
          {
            label: "Reach",
            value: "84K users",
            icon: <GroupIcon />,
            iconBg: "bg-blue-light-50 dark:bg-blue-light-500/15",
          },
        ]}
      />
      <div className="mt-6 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          All Promotions
        </h3>
        <Button
          size="sm"
          onClick={openModal}
          disabled={isReadOnly}
          startIcon={<PlusIcon className="size-4" />}
        >
          Create Promo
        </Button>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {promotions.map((p) => (
          <PromoCard
            key={p.id}
            p={p}
            disabled={isReadOnly}
            onToggle={togglePromoStatus}
          />
        ))}
      </div>
      <Modal isOpen={isOpen} onClose={closeModal} className="max-w-[500px] m-4">
        <form ref={formRef} className="p-6" onSubmit={(e) => { e.preventDefault(); handleCreate(); }}>
          <h4 className="mb-1 text-xl font-semibold text-gray-800 dark:text-white/90">
            Create Promotion
          </h4>
          <p className="mb-5 text-sm text-gray-500 dark:text-gray-400">
            Launch a new discount code for customers.
          </p>
          <div className="space-y-4">
            <div>
              <Label>Promo Code</Label>
              <input name="code" className={inputCls} placeholder="e.g. SUMMER25" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Type</Label>
                <select name="type" defaultValue="Percentage"
                  className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                >
                  <option value="Percentage">Percentage</option>
                  <option value="Fixed">Fixed Amount</option>
                  <option value="Free Delivery">Free Delivery</option>
                </select>
              </div>
              <div>
                <Label>Value</Label>
                <input name="value" className={inputCls} placeholder="e.g. 20% or GH₵10" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Min Order (GH₵)</Label>
                <input name="minOrder" type="number" defaultValue={50} className={inputCls} />
              </div>
              <div>
                <Label>Max Usage</Label>
                <input name="maxUsage" type="number" defaultValue={1000} className={inputCls} />
              </div>
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={closeModal}
              className="inline-flex items-center justify-center rounded-lg bg-white px-4 py-3 text-sm font-medium text-gray-700 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-700 dark:hover:bg-white/[0.03] dark:hover:text-gray-300">
              Cancel
            </button>
            <button type="submit"
              className="inline-flex items-center justify-center rounded-lg bg-brand-500 px-4 py-3 text-sm font-medium text-white shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300">
              Create
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
