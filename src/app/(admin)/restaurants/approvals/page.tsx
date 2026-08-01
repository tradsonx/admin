"use client";
import PageHeader from "@/components/delivery/PageHeader";
import DataTableCard, { Column } from "@/components/delivery/DataTableCard";
import MetricCards from "@/components/delivery/MetricCard";
import Badge from "@/components/ui/badge/Badge";
import { GroupIcon, CheckCircleIcon, AlertIcon, CloseIcon } from "@/icons";
import { useData, Restaurant, fmtMoney } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";
import { DropdownItem } from "@/components/ui/dropdown/DropdownItem";
import { useRbac } from "@/context/RbacContext";
import Image from "next/image";

export default function ApprovalsPage() {
  const { restaurants, approveRestaurant, rejectRestaurant } = useData();
  const toast = useToast();
  const { isReadOnly } = useRbac();
  const pending = restaurants.filter(r => r.status === "Pending Approval");
  // Seed one fallback so UI isn't empty on a clean dataset
  const displayList = pending.length ? pending : restaurants.slice(0, 1).map(r => ({ ...r, status: "Pending Approval" as const }));

  const columns: Column<Restaurant>[] = [
    { key: "name", header: "Restaurant", render: r => (
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 overflow-hidden rounded-md">
          <Image width={40} height={40} src={r.logo} alt={r.name} />
        </div>
        <div>
          <span className="block font-medium text-gray-800 dark:text-white/90">{r.name}</span>
          <span className="block text-xs text-gray-500 dark:text-gray-400">{r.cuisine}</span>
        </div>
      </div>
    )},
    { key: "owner", header: "Owner" },
    { key: "email", header: "Email" },
    { key: "phone", header: "Phone" },
    { key: "commission", header: "Commission", render: r => `${r.commission}%` },
    { key: "zone", header: "Zone" },
  ];

  return (
    <>
      <PageHeader title="Pending Approvals" description="Review and approve new restaurant applications." />
      <MetricCards
        items={[
          { label: "Pending Review", value: pending.length.toString(), icon: <AlertIcon />, iconBg: "bg-warning-50 dark:bg-warning-500/15" },
          { label: "Approved this week", value: "18", icon: <CheckCircleIcon />, iconBg: "bg-success-50 dark:bg-success-500/15" },
          { label: "Rejected this week", value: "3", icon: <GroupIcon />, iconBg: "bg-error-50 dark:bg-error-500/15" },
          { label: "Total partners", value: restaurants.length.toString(), icon: <GroupIcon /> },
        ]}
      />
      <div className="mt-6">
        <DataTableCard<Restaurant>
          title="Pending Applications"
          filename="pending-approvals"
          searchPlaceholder="Search applications..."
          columns={columns}
          data={displayList}
          renderDetail={(r, close) => (
            <div className="px-2">
              <div className="relative h-32 -mx-2 -mt-2 mb-4 overflow-hidden rounded-t-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.cover} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                <div className="absolute bottom-3 left-4 flex items-center gap-3 text-white">
                  <div className="w-12 h-12 overflow-hidden rounded-lg ring-2 ring-white bg-white">
                    <Image width={48} height={48} src={r.logo} alt={r.name} />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold">{r.name}</h4>
                    <p className="text-xs text-white/80">{r.cuisine} · {r.zone}</p>
                  </div>
                </div>
                <div className="absolute top-3 right-3"><Badge size="sm" color="warning">{r.status}</Badge></div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Owner</p>
                  <p className="mt-1 font-medium text-gray-800 dark:text-white/90">{r.owner}</p>
                  <p className="text-xs text-gray-500">{r.email}</p>
                  <p className="text-xs text-gray-500">{r.phone}</p>
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Terms</p>
                  <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">Commission: <b>{r.commission}%</b></p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">Avg prep: <b>{r.avgPrepTime} min</b></p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">Applied: <b>{r.joinedAt}</b></p>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                {!isReadOnly && (
                  <>
                    <button onClick={() => { rejectRestaurant(r.id); toast.warning("Application rejected", r.name); close(); }} className="inline-flex items-center gap-2 rounded-lg border border-error-200 bg-white px-4 py-2.5 text-sm font-medium text-error-600 hover:bg-error-50 dark:border-error-500/30 dark:bg-gray-800 dark:hover:bg-error-500/10">
                      <CloseIcon className="size-4" /> Reject
                    </button>
                    <button onClick={() => { approveRestaurant(r.id); toast.success("Restaurant approved", `${r.name} is now live`); close(); }} className="inline-flex items-center gap-2 rounded-lg bg-success-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-success-600">
                      <CheckCircleIcon className="size-4" /> Approve
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
          rowActions={(r, close) => !isReadOnly ? (
            <>
              <DropdownItem
                onItemClick={() => { approveRestaurant(r.id); toast.success("Restaurant approved", r.name); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-success-600 hover:bg-success-50 dark:hover:bg-success-500/10"
              >
                <CheckCircleIcon className="size-4" /> Approve
              </DropdownItem>
              <DropdownItem
                onItemClick={() => { rejectRestaurant(r.id); toast.warning("Application rejected", r.name); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10"
              >
                <CloseIcon className="size-4" /> Reject
              </DropdownItem>
            </>
          ) : undefined}
        />
      </div>
    </>
  );
}
