"use client";
import MetricCards from "@/components/delivery/MetricCard";
import PageHeader from "@/components/delivery/PageHeader";
import RevenueOrdersChart from "@/components/delivery/RevenueOrdersChart";
import TopZonesCard from "@/components/delivery/TopZonesCard";
import OrdersByHourChart from "@/components/delivery/OrdersByHourChart";
import DailyTarget from "@/components/delivery/DailyTarget";
import Leaderboard from "@/components/live/Leaderboard";
import { useData, fmtMoney } from "@/context/DataContext";
import { DollarLineIcon, GroupIcon, BoxIconLine, ShootingStarIcon, ArrowUpIcon } from "@/icons";

export default function AnalyticsPage() {
  const { restaurants, riders, kpis } = useData();
  const topRest = [...restaurants].sort((a,b)=>b.ordersMonth-a.ordersMonth).slice(0,6).map((r,i)=>({ rank: i+1, name: r.name, sub: r.cuisine, metric: `${r.ordersMonth} orders` }));
  const topRiders = [...riders].sort((a,b)=>b.ordersMonth-a.ordersMonth).slice(0,6).map((r,i)=>({ rank: i+1, name: r.name, sub: r.zone, metric: `${r.ordersMonth} orders` }));

  return (
    <>
      <PageHeader title="Analytics" description="Deep-dive analytics into revenue, orders, customers, restaurants and rider performance." />
      <MetricCards
        items={[
          { label: "Revenue (MTD)", value: fmtMoney(1840000), icon: <DollarLineIcon />, trend: { direction: "up", value: "18.2%" }, iconBg: "bg-success-50 dark:bg-success-500/15" },
          { label: "Orders (MTD)", value: "124,892", icon: <BoxIconLine />, trend: { direction: "up", value: "12.4%" }, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
          { label: "Active Users", value: "86,421", icon: <GroupIcon />, trend: { direction: "up", value: "6.8%" }, iconBg: "bg-warning-50 dark:bg-warning-500/15" },
          { label: "Avg Rating", value: `${kpis.csat} / 5`, icon: <ShootingStarIcon />, iconBg: "bg-blue-light-50 dark:bg-blue-light-500/15" },
        ]}
      />
      <div className="grid grid-cols-12 gap-4 md:gap-6 mt-6">
        <div className="col-span-12"><RevenueOrdersChart /></div>
        <div className="col-span-12 xl:col-span-5"><DailyTarget /></div>
        <div className="col-span-12 xl:col-span-7"><OrdersByHourChart /></div>
        <div className="col-span-12 xl:col-span-5"><TopZonesCard /></div>
        <div className="col-span-12 xl:col-span-3">
          <Leaderboard title="Top Restaurants" subtitle="By orders this month" rows={topRest} metricLabel="orders" />
        </div>
        <div className="col-span-12 xl:col-span-4">
          <Leaderboard title="Top Riders" subtitle="By deliveries this month" rows={topRiders} metricLabel="orders" />
        </div>
      </div>
    </>
  );
}
