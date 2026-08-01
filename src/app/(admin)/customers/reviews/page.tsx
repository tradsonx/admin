"use client";
import PageHeader from "@/components/delivery/PageHeader";
import DataTableCard from "@/components/delivery/DataTableCard";
import Badge from "@/components/ui/badge/Badge";
import MetricCards from "@/components/delivery/MetricCard";
import { DropdownItem } from "@/components/ui/dropdown/DropdownItem";
import { ShootingStarIcon, CheckCircleIcon, AlertIcon, GroupIcon } from "@/icons";
import { useData, Review } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";
import Image from "next/image";

export default function ReviewsPage() {
  const { reviews, deleteReview, approveReview } = useData();
  const toast = useToast();
  const avg = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : "0.0";
  const flagged = reviews.filter((r) => r.status === "Flagged").length;

  return (
    <>
      <PageHeader title="Reviews & Ratings" description="Moderate customer reviews for restaurants and riders." />
      <MetricCards
        items={[
          { label: "Avg Rating", value: `${avg} / 5`, icon: <ShootingStarIcon />, iconBg: "bg-warning-50 dark:bg-warning-500/15" },
          { label: "Total Reviews", value: reviews.length.toLocaleString(), icon: <GroupIcon /> },
          { label: "Published", value: (reviews.length - flagged).toString(), icon: <CheckCircleIcon />, iconBg: "bg-success-50 dark:bg-success-500/15" },
          { label: "Flagged", value: flagged.toString(), icon: <AlertIcon />, iconBg: "bg-error-50 dark:bg-error-500/15" },
        ]}
      />
      <div className="mt-6">
        <DataTableCard<Review>
          title="Reviews"
          filename="reviews"
          searchPlaceholder="Search reviews..."
          columns={[
            {
              key: "customer", header: "Customer", render: (r) => (
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 overflow-hidden rounded-full">
                    <Image width={36} height={36} src={r.avatar} alt={r.customer} />
                  </div>
                  <span>{r.customer}</span>
                </div>
              ),
            },
            { key: "targetType", header: "Target", render: (r) => <Badge size="sm" color={r.targetType === "Restaurant" ? "primary" : "info"}>{r.targetType}</Badge> },
            { key: "target", header: "Name" },
            { key: "rating", header: "Rating", render: (r) => <span className="font-bold text-warning-600">{"★".repeat(r.rating)}<span className="text-gray-300">{"★".repeat(5 - r.rating)}</span></span> },
            { key: "comment", header: "Comment" },
            { key: "date", header: "Date" },
            { key: "status", header: "Status", render: (r) => <Badge size="sm" color={r.status === "Published" ? "success" : "error"}>{r.status}</Badge> },
          ]}
          data={reviews}
          onDelete={(r) => deleteReview(r.id)}
          rowActions={(r, close) => (
            <>
              {r.status === "Flagged" && (
                <DropdownItem
                  onItemClick={() => { approveReview(r.id); toast.success("Review approved", "Comment is now published"); close(); }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-success-600 hover:bg-success-50 dark:hover:bg-success-500/10"
                >
                  Approve
                </DropdownItem>
              )}
              <DropdownItem
                onItemClick={() => { deleteReview(r.id); toast.warning("Review removed", "Comment taken down"); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10"
              >
                Take Down
              </DropdownItem>
            </>
          )}
        />
      </div>
    </>
  );
}
