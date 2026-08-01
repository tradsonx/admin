"use client";
import PageHeader from "@/components/delivery/PageHeader";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { useRbac } from "@/context/RbacContext";
import { useToast } from "@/context/ToastContext";
import { useData } from "@/context/DataContext";
import {
  CheckCircleIcon,
  DollarLineIcon,
  BoltIcon,
  TimeIcon,
} from "@/icons";
import { useState } from "react";

const Globe = () => (
  <svg className="size-5 text-brand-500" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3a15 15 0 010 18M12 3a15 15 0 000 18" />
  </svg>
);

const Toggle = ({
  label,
  desc,
  defaultOn = true,
  disabled,
  onChange,
}: {
  label: string;
  desc: string;
  defaultOn?: boolean;
  disabled?: boolean;
  onChange?: (on: boolean) => void;
}) => {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
      <div>
        <p className="text-sm font-medium text-gray-800 dark:text-white/90">{label}</p>
        <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{desc}</p>
      </div>
      <button
        disabled={disabled}
        onClick={() => { setOn(!on); onChange && onChange(!on); }}
        className={`relative mt-1 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
          on ? "bg-success-500" : "bg-gray-300 dark:bg-gray-700"
        } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
      >
        <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${on ? "translate-x-5" : "translate-x-0.5"}`}></span>
      </button>
    </div>
  );
};

const Stat = ({ label, value, icon, tone = "bg-gray-50 dark:bg-white/5" }: { label: string; value: string; icon: React.ReactNode; tone?: string }) => (
  <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
    <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg ${tone}`}>{icon}</div>
    <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
    <p className="mt-1 text-lg font-bold text-gray-800 dark:text-white/90">{value}</p>
  </div>
);

export default function GeneralSettingsPage() {
  const { isReadOnly } = useRbac();
  const toast = useToast();
  const { resetAll } = useData();
  const [commission, setCommission] = useState("22");
  const [deliveryFee, setDeliveryFee] = useState("15");
  const [serviceFee, setServiceFee] = useState("5");
  const [currency, setCurrency] = useState("GHS");
  const [cities, setCities] = useState("Accra, Tema, Kumasi");
  const [email, setEmail] = useState("support@ubereats.gh");
  const [maxTime, setMaxTime] = useState("45");
  const [refundThreshold, setRefundThreshold] = useState("50");
  const [minRating, setMinRating] = useState("4.0");
  const [lowStock, setLowStock] = useState("10");

  const inputCls =
    "h-11 w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 disabled:opacity-50";

  const handleSave = () => {
    toast.success("Settings saved", "Business rules updated successfully");
  };

  return (
    <>
      <PageHeader
        title="General Settings"
        description="Platform-wide configuration, business rules and preferences."
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Stat label="Platform Status" value="Live" icon={<CheckCircleIcon className="size-5 text-success-600" />} tone="bg-success-50 dark:bg-success-500/15" />
        <Stat label="Default Commission" value={`${commission}%`} icon={<DollarLineIcon className="size-5 text-brand-500" />} tone="bg-brand-50 dark:bg-brand-500/15" />
        <Stat label="Base Delivery Fee" value={`GH₵ ${deliveryFee}`} icon={<BoltIcon className="size-5 text-warning-500" />} tone="bg-warning-50 dark:bg-warning-500/15" />
        <Stat label="Avg Prep SLA" value={`${maxTime} min`} icon={<TimeIcon className="size-5 text-blue-light-500" />} tone="bg-blue-light-50 dark:bg-blue-light-500/15" />
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">Business Rules</h4>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Configure core fees, currency and market coverage.</p>
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div><Label>Platform Commission (%)</Label><input disabled={isReadOnly} className={inputCls} value={commission} onChange={(e) => setCommission(e.target.value)} /></div>
          <div><Label>Base Delivery Fee (GH₵)</Label><input disabled={isReadOnly} className={inputCls} value={deliveryFee} onChange={(e) => setDeliveryFee(e.target.value)} /></div>
          <div><Label>Service Fee (%)</Label><input disabled={isReadOnly} className={inputCls} value={serviceFee} onChange={(e) => setServiceFee(e.target.value)} /></div>
          <div><Label>Currency</Label>
            <select disabled={isReadOnly} className={inputCls} value={currency} onChange={(e) => setCurrency(e.target.value)}>
              <option value="GHS">GHS — Ghana Cedi</option>
              <option value="NGN">NGN — Nigerian Naira</option>
              <option value="KES">KES — Kenyan Shilling</option>
              <option value="USD">USD — US Dollar</option>
            </select>
          </div>
          <div><Label>Operating Cities</Label><input disabled={isReadOnly} className={inputCls} value={cities} onChange={(e) => setCities(e.target.value)} /></div>
          <div><Label>Support Email</Label><input disabled={isReadOnly} className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        </div>
        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={() => { resetAll(); localStorage.removeItem("ubereats_admin_state_v1"); toast.info("Demo data reset", "All data restored to seed"); }}
            className="text-sm text-gray-500 hover:text-error-500 dark:text-gray-400"
          >
            Reset demo data
          </button>
          <Button size="sm" onClick={handleSave} disabled={isReadOnly}>Save Changes</Button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">Feature Toggles</h4>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Turn platform features on or off instantly.</p>
          <div className="mt-5 space-y-3">
            <Toggle label="Cash on Delivery" desc="Allow customers to pay couriers in cash" defaultOn disabled={isReadOnly} onChange={() => toast.info("Feature toggled")} />
            <Toggle label="Schedule Orders" desc="Let customers schedule orders for later" defaultOn disabled={isReadOnly} onChange={() => toast.info("Feature toggled")} />
            <Toggle label="Auto-Payouts" desc="Automatically disburse restaurant earnings weekly" defaultOn disabled={isReadOnly} onChange={() => toast.info("Feature toggled")} />
            <Toggle label="Referral Program" desc="Enable driver/customer referral bonuses" disabled={isReadOnly} onChange={() => toast.info("Feature toggled")} />
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">Thresholds & Alerts</h4>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">SLA targets and incident alert thresholds.</p>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><Label>Max Delivery Time (min)</Label><input disabled={isReadOnly} type="number" className={inputCls} value={maxTime} onChange={(e) => setMaxTime(e.target.value)} /></div>
            <div><Label>Refund Auto-approve (GH₵)</Label><input disabled={isReadOnly} type="number" className={inputCls} value={refundThreshold} onChange={(e) => setRefundThreshold(e.target.value)} /></div>
            <div><Label>Min Rider Rating</Label><input disabled={isReadOnly} className={inputCls} value={minRating} onChange={(e) => setMinRating(e.target.value)} /></div>
            <div><Label>Low Stock Alert Threshold</Label><input disabled={isReadOnly} type="number" className={inputCls} value={lowStock} onChange={(e) => setLowStock(e.target.value)} /></div>
          </div>
          <div className="mt-6 flex justify-end">
            <Button size="sm" variant="outline" disabled={isReadOnly} onClick={() => toast.info("Defaults restored")}>Reset to Defaults</Button>
          </div>
        </div>
      </div>
    </>
  );
}
