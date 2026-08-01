"use client";
import PageHeader from "@/components/delivery/PageHeader";
import DataTableCard from "@/components/delivery/DataTableCard";
import MetricCards from "@/components/delivery/MetricCard";
import { useData, fmtMoney } from "@/context/DataContext";
import { GroupIcon, ArrowUpIcon, ArrowDownIcon, ShootingStarIcon, BoltIcon } from "@/icons";
import OrdersByHourChart from "@/components/delivery/OrdersByHourChart";
import RevenueOrdersChart from "@/components/delivery/RevenueOrdersChart";

export default function RestaurantPerfPage() {
  const { restaurants } = useData();
  const top = [...restaurants].sort((a,b)=>b.ordersMonth-a.ordersMonth).slice(0,10);
  return (
    <>
      <PageHeader title="Restaurant Performance" description="Analyze restaurant performance across orders, ratings and revenue." />
      <MetricCards
        items={[
          { label: "Top Restaurant", value: top[0]?.name || "-", icon: <ShootingStarIcon />, iconBg: "bg-warning-50 dark:bg-warning-500/15" },
          { label: "Best Rating", value: `${Math.max(...restaurants.map(r=>r.rating))} / 5`, icon: <ShootingStarIcon />, iconBg: "bg-success-50 dark:bg-success-500/15" },
          { label: "Top Cuisine", value: "Fast Food", icon: <BoltIcon />, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
          { label: "Total Partners", value: restaurants.length.toString(), icon: <GroupIcon /> },
        ]}
      />
      <div className="grid grid-cols-12 gap-6 mt-6">
        <div className="col-span-12 xl:col-span-7"><RevenueOrdersChart /></div>
        <div className="col-span-12 xl:col-span-5"><OrdersByHourChart /></div>
      </div>
      <div className="mt-6">
        <DataTableCard
          title="Top 10 Restaurants"
          filename="restaurant-performance"
          columns={[
            { key: "name", header: "Restaurant" },
            { key: "cuisine", header: "Cuisine" },
            { key: "ordersMonth", header: "Orders (MTD)" },
            { key: "earnings", header: "Earnings Today", render: r => fmtMoney(r.earnings) },
            { key: "rating", header: "Rating" },
            { key: "avgPrepTime", header: "Prep Time", render: r => `${r.avgPrepTime} min` },
          ]}
          data={top.map((r,i)=>({...r, id: `p-${i}`}))}
        />
      </div>
    </>
  );
}
