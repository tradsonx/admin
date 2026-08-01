"use client";
import PageHeader from "@/components/delivery/PageHeader";
import MetricCards from "@/components/delivery/MetricCard";
import LiveMapCard from "@/components/live/LiveMapCard";
import { useData } from "@/context/DataContext";
import { PaperPlaneIcon, CheckCircleIcon, TimeIcon, BoltIcon } from "@/icons";

export default function LiveMapPage() {
  const { riders } = useData();
  const active = riders.filter(r=>r.status==="On Delivery").length;
  const avail = riders.filter(r=>r.status==="Available").length;
  const offline = riders.filter(r=>r.status==="Offline").length;
  return (
    <>
      <PageHeader title="Live Fleet Map" description="Real-time rider locations and delivery status across the city." />
      <MetricCards
        items={[
          { label: "On Delivery", value: active.toString(), icon: <PaperPlaneIcon />, iconBg: "bg-blue-light-50 dark:bg-blue-light-500/15" },
          { label: "Available", value: avail.toString(), icon: <CheckCircleIcon />, iconBg: "bg-success-50 dark:bg-success-500/15" },
          { label: "Avg Delivery Time", value: "28 min", icon: <TimeIcon />, iconBg: "bg-warning-50 dark:bg-warning-500/15" },
          { label: "On-time Rate", value: "94.2%", icon: <BoltIcon />, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
        ]}
      />
      <div className="mt-6"><LiveMapCard riders={riders} fullWidth /></div>
    </>
  );
}
