"use client";
import PageHeader from "@/components/delivery/PageHeader";
import TopZonesCard from "@/components/delivery/TopZonesCard";
import LiveMapCard from "@/components/live/LiveMapCard";
import MetricCards from "@/components/delivery/MetricCard";
import { useData } from "@/context/DataContext";
import { GroupIcon, PaperPlaneIcon, DollarLineIcon, BoxIconLine } from "@/icons";

export default function ZonesPage() {
  const { riders } = useData();
  return (
    <>
      <PageHeader title="Zones & Geofencing" description="Delivery zones, coverage areas and geofence settings." />
      <MetricCards
        items={[
          { label: "Active Zones", value: "8", icon: <GroupIcon /> },
          { label: "Total Riders", value: riders.length.toString(), icon: <PaperPlaneIcon /> },
          { label: "Top Zone Revenue", value: "GH₵ 428K", icon: <DollarLineIcon />, iconBg: "bg-success-50 dark:bg-success-500/15" },
          { label: "Top Zone Orders", value: "4,284", icon: <BoxIconLine />, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
        ]}
      />
      <div className="grid grid-cols-12 gap-6 mt-6">
        <div className="col-span-12 xl:col-span-7"><LiveMapCard riders={riders} fullWidth /></div>
        <div className="col-span-12 xl:col-span-5"><TopZonesCard /></div>
      </div>
    </>
  );
}
