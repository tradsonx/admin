"use client";
import React from "react";
import MetricCards from "@/components/delivery/MetricCard";
import PageHeader from "@/components/delivery/PageHeader";
import DailyTarget from "@/components/delivery/DailyTarget";
import OrdersByHourChart from "@/components/delivery/OrdersByHourChart";
import RevenueOrdersChart from "@/components/delivery/RevenueOrdersChart";
import TopZonesCard from "@/components/delivery/TopZonesCard";
import LiveOrders from "@/components/delivery/LiveOrders";
import AlertCard from "@/components/live/AlertCard";
import OrderFunnel from "@/components/live/OrderFunnel";
import ActivityFeed from "@/components/live/ActivityFeed";
import Leaderboard from "@/components/live/Leaderboard";
import LiveMapCard from "@/components/live/LiveMapCard";
import { useData, fmtMoney } from "@/context/DataContext";
import {
  BoxIconLine,
  GroupIcon,
  DollarLineIcon,
  PaperPlaneIcon,
  TimeIcon,
  CheckCircleIcon,
  AlertIcon,
  ShootingStarIcon,
  BoxIcon,
  GroupIcon as UserIcon,
} from "@/icons";

export default function DashboardClient() {
  const { orders, riders, restaurants, kpis, activity, notifications, tickets } = useData();

  const pending = orders.filter(o=>o.status==="Pending").length;
  const preparing = orders.filter(o=>o.status==="Preparing").length;
  const out = orders.filter(o=>o.status==="Out for Delivery").length;
  const delivered = orders.filter(o=>o.status==="Delivered").length;
  const cancelled = orders.filter(o=>o.status==="Cancelled").length;

  const alerts = [
    { id:"1", level:"critical" as const, title:"12 orders delayed >45min", detail:"Tema & Spintex zones running late due to traffic", time:"5 min ago" },
    { id:"2", level:"critical" as const, title:"Payout failed — Burger King", detail:"Bank rejected transfer; retry initiated automatically", time:"12 min ago" },
    { id:"3", level:"warning" as const, title:"3 restaurants nearing capacity", detail:"KFC Osu · Papa's Pizza · Chicken Man — prep times spiking", time:"18 min ago" },
    { id:"4", level:"warning" as const, title:"High refund rate this week", detail:"4.2% vs 2.8% target — investigate Shawarma King", time:"1 hr ago" },
    { id:"5", level:"info" as const, title:"5 new restaurant applications", detail:"Awaiting your review in Approvals queue", time:"2 hrs ago" },
    { id:"6", level:"info" as const, title:"System update scheduled", detail:"Maintenance window tonight 2AM-3AM", time:"4 hrs ago" },
  ];

  const topRestaurants = [...restaurants]
    .sort((a,b) => b.ordersToday - a.ordersToday)
    .slice(0,6)
    .map((r, i) => ({
      rank: i+1,
      name: r.name,
      sub: r.cuisine,
      metric: `${r.ordersToday} orders`,
    }));

  const topRiders = [...riders]
    .sort((a,b) => b.ordersToday - a.ordersToday)
    .slice(0,6)
    .map((r, i) => ({
      rank: i+1,
      name: r.name,
      sub: r.zone,
      metric: `${r.ordersToday} orders`,
    }));

  return (
    <>
      <PageHeader
        title="Command Center"
        description="Real-time operations overview. Monitor orders, riders, revenue, and incidents across the platform."
      />

      {/* Row 1: 8 KPIs */}
      <MetricCards
        items={[
          { label: "Revenue Today", value: fmtMoney(kpis.revenue), icon: <DollarLineIcon />, trend: { direction: "up", value: "12.4%" }, iconBg: "bg-success-50 dark:bg-success-500/15" },
          { label: "Orders Today", value: kpis.ordersToday.toLocaleString(), icon: <BoxIconLine />, trend: { direction: "up", value: "8.2%" }, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
          { label: "Active Riders", value: kpis.activeRiders.toString(), icon: <PaperPlaneIcon />, iconBg: "bg-blue-light-50 dark:bg-blue-light-500/15" },
          { label: "Active Restaurants", value: kpis.activeRestaurants.toString(), icon: <GroupIcon />, trend: { direction: "up", value: "3.1%" }, iconBg: "bg-warning-50 dark:bg-warning-500/15" },
          { label: "Avg Delivery Time", value: `${kpis.avgDeliveryTime} min`, icon: <TimeIcon />, trend: { direction: "down", value: "2 min" }, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
          { label: "On-time Rate", value: `${kpis.onTimeRate}%`, icon: <CheckCircleIcon />, trend: { direction: "up", value: "1.4%" }, iconBg: "bg-success-50 dark:bg-success-500/15" },
          { label: "Cancel Rate", value: `${kpis.cancelRate}%`, icon: <AlertIcon />, iconBg: "bg-error-50 dark:bg-error-500/15" },
          { label: "CSAT Score", value: `${kpis.csat} / 5`, icon: <ShootingStarIcon />, trend: { direction: "up", value: "0.2" }, iconBg: "bg-warning-50 dark:bg-warning-500/15" },
        ]}
      />

      {/* Row 2: Live Map + Alerts + Funnel */}
      <div className="grid grid-cols-12 gap-4 md:gap-6 mt-6">
        <div className="col-span-12 xl:col-span-7">
          <LiveMapCard riders={riders} />
        </div>
        <div className="col-span-12 xl:col-span-5 space-y-6">
          <AlertCard alerts={alerts} />
        </div>
      </div>

      {/* Row 3: Funnel + Daily Target */}
      <div className="grid grid-cols-12 gap-4 md:gap-6 mt-6">
        <div className="col-span-12 xl:col-span-7">
          <OrderFunnel
            stages={[
              { label: "Pending", count: pending, color: "warning", icon: <TimeIcon className="size-5" /> },
              { label: "Preparing", count: preparing, color: "primary", icon: <BoxIcon className="size-5" /> },
              { label: "Out for Delivery", count: out, color: "info", icon: <PaperPlaneIcon className="size-5" /> },
              { label: "Delivered", count: delivered, color: "success", icon: <CheckCircleIcon className="size-5" /> },
              { label: "Cancelled", count: cancelled, color: "error", icon: <AlertIcon className="size-5" /> },
            ]}
          />
        </div>
        <div className="col-span-12 xl:col-span-5">
          <DailyTarget />
        </div>
      </div>

      {/* Row 4: Charts */}
      <div className="grid grid-cols-12 gap-4 md:gap-6 mt-6">
        <div className="col-span-12 xl:col-span-7 space-y-6">
          <RevenueOrdersChart />
        </div>
        <div className="col-span-12 xl:col-span-5 space-y-6">
          <OrdersByHourChart />
          <TopZonesCard />
        </div>
      </div>

      {/* Row 5: Live Orders + Activity */}
      <div className="grid grid-cols-12 gap-4 md:gap-6 mt-6">
        <div className="col-span-12 xl:col-span-8">
          <LiveOrders />
        </div>
        <div className="col-span-12 xl:col-span-4">
          <ActivityFeed events={activity} />
        </div>
      </div>

      {/* Row 6: Leaderboards */}
      <div className="grid grid-cols-12 gap-4 md:gap-6 mt-6">
        <div className="col-span-12 xl:col-span-6">
          <Leaderboard title="Top Restaurants" subtitle="By orders today" rows={topRestaurants} metricLabel="orders today" />
        </div>
        <div className="col-span-12 xl:col-span-6">
          <Leaderboard title="Top Riders" subtitle="By deliveries today" rows={topRiders} metricLabel="deliveries today" />
        </div>
      </div>
    </>
  );
}
