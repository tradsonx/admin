"use client";
import PageHeader from "@/components/delivery/PageHeader";
import {
  CheckCircleIcon,
  BoltIcon,
  BoxIcon,
  BoxIconLine,
} from "@/icons";
import Badge from "@/components/ui/badge/Badge";

const tiers = [
  {
    name: "Platinum",
    color: "info" as const,
    customers: 1248,
    benefits:
      "Free delivery on all orders · Priority support · 10% cashback",
    threshold: "100+ orders",
    icon: <CheckCircleIcon className="size-7 text-brand-500" />,
    accent: "bg-brand-50 dark:bg-brand-500/15",
  },
  {
    name: "Gold",
    color: "warning" as const,
    customers: 8942,
    benefits: "Free delivery over GH₵80 · 5% cashback",
    threshold: "50+ orders",
    icon: <BoltIcon className="size-7 text-warning-500" />,
    accent: "bg-warning-50 dark:bg-warning-500/15",
  },
  {
    name: "Silver",
    color: "light" as const,
    customers: 34210,
    benefits: "Discounted delivery fees",
    threshold: "15+ orders",
    icon: <BoxIcon className="size-7 text-gray-500" />,
    accent: "bg-gray-50 dark:bg-white/5",
  },
  {
    name: "Bronze",
    color: "primary" as const,
    customers: 84082,
    benefits: "Standard delivery, eligible for promos",
    threshold: "Entry",
    icon: <BoxIconLine className="size-7 text-orange-500" />,
    accent: "bg-orange-50 dark:bg-orange-500/10",
  },
];

export default function TiersPage() {
  return (
    <>
      <PageHeader
        title="Customer Tiers & Segments"
        description="Loyalty tiers and customer segmentation rules."
      />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        {tiers.map((t) => (
          <div
            key={t.name}
            className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]"
          >
            <div className="flex items-center justify-between">
              <span
                className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${t.accent}`}
              >
                {t.icon}
              </span>
              <Badge color={t.color} size="sm">
                {t.threshold}
              </Badge>
            </div>
            <h3 className="mt-4 text-lg font-semibold text-gray-800 dark:text-white/90">
              {t.name}
            </h3>
            <p className="mt-1 text-2xl font-bold text-gray-800 dark:text-white/90">
              {t.customers.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">customers</p>
            <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
              {t.benefits}
            </p>
          </div>
        ))}
      </div>
    </>
  );
}
