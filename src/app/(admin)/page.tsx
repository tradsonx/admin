import type { Metadata } from "next";
import MetricCards from "@/components/delivery/MetricCard";
import React from "react";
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
import DashboardClient from "./DashboardClient";
import {
  BoxIconLine,
  GroupIcon,
  DollarLineIcon,
  PaperPlaneIcon,
  TimeIcon,
  CheckCircleIcon,
  AlertIcon,
  ShootingStarIcon,
} from "@/icons";

export const metadata: Metadata = {
  title: "UberEats Super Admin Dashboard",
  description: "UberEats-style super admin dashboard with RBAC - Command Center",
};

export default function Dashboard() {
  return <DashboardClient />;
}
