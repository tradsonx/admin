"use client";
import MetricCards from "@/components/delivery/MetricCard";
import DataTableCard from "@/components/delivery/DataTableCard";
import PageHeader from "@/components/delivery/PageHeader";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import Label from "@/components/form/Label";
import { useModal } from "@/hooks/useModal";
import { GroupIcon, CheckCircleIcon, ShootingStarIcon, BoltIcon } from "@/icons";
import { useData, Restaurant, fmtMoney } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";
import { DropdownItem } from "@/components/ui/dropdown/DropdownItem";
import { useRbac } from "@/context/RbacContext";
import Image from "next/image";
import { useState } from "react";

const statusColor = (s: Restaurant["status"]) =>
  s === "Active" ? "success" : s === "Pending Approval" ? "warning" : s === "Suspended" ? "error" : "light";

const CUISINES = ["Fast Food","Pizza","Chicken","Burgers","Lebanese","Asian","Local Ghanaian","Sushi","Indian","Desserts","Coffee"];
const ZONES = ["Accra Central","Tema","East Legon","Osu","Spintex","Cantonments","Dzorwulu","Labone"];

export default function RestaurantsPage() {
  const { restaurants, toggleRestaurantStatus, deleteRestaurant, addRestaurant } = useData();
  const toast = useToast();
  const { isReadOnly } = useRbac();
  const { isOpen, openModal, closeModal } = useModal();

  const [form, setForm] = useState({
    name: "", cuisine: "Fast Food", owner: "", email: "", phone: "", zone: "Accra Central", commission: 22,
  });

  const pending = restaurants.filter((r) => r.status === "Pending Approval").length;
  const active = restaurants.filter((r) => r.status === "Active").length;
  const avg = (restaurants.reduce((s, r) => s + r.rating, 0) / Math.max(1, restaurants.length)).toFixed(1);

  return (
    <>
      <PageHeader
        title="All Restaurants"
        description="Manage restaurant partners, performance, approvals, and commissions."
      />
      <MetricCards
        items={[
          { label: "Total Restaurants", value: restaurants.length.toString(), icon: <GroupIcon />, trend: { direction: "up", value: "3.1%" } },
          { label: "Active Now", value: active.toString(), icon: <CheckCircleIcon />, iconBg: "bg-success-50 dark:bg-success-500/15" },
          { label: "Pending Approval", value: pending.toString(), icon: <BoltIcon />, iconBg: "bg-warning-50 dark:bg-warning-500/15" },
          { label: "Avg Rating", value: `${avg} / 5`, icon: <ShootingStarIcon />, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
        ]}
      />
      <div className="mt-6">
        <DataTableCard<Restaurant>
          title="Partner Restaurants"
          subtitle="Full directory of restaurant partners on the platform"
          actionLabel={isReadOnly ? undefined : "Add Restaurant"}
          onAction={openModal}
          filename="restaurants"
          searchPlaceholder="Search restaurants, cuisine, owner..."
          columns={[
            {
              key: "name", header: "Restaurant", render: (r) => (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 overflow-hidden rounded-md">
                    <Image width={40} height={40} src={r.logo} alt={r.name} />
                  </div>
                  <div>
                    <span className="block font-medium text-gray-800 text-theme-sm dark:text-white/90">{r.name}</span>
                    <span className="block text-gray-500 text-theme-xs dark:text-gray-400">{r.cuisine} · {r.zone}</span>
                  </div>
                </div>
              ),
            },
            { key: "owner", header: "Owner" },
            { key: "rating", header: "Rating", render: (r) => <span className="font-semibold text-warning-600">★ {r.rating}</span> },
            { key: "ordersToday", header: "Orders Today" },
            { key: "commission", header: "Commission", render: (r) => `${r.commission}%` },
            { key: "earnings", header: "Earnings Today", render: (r) => <span className="font-semibold">{fmtMoney(r.earnings)}</span> },
            { key: "avgPrepTime", header: "Avg Prep", render: (r) => `${r.avgPrepTime} min` },
            { key: "status", header: "Status", render: (r) => (
              <Badge size="sm" color={statusColor(r.status) as "success"|"warning"|"error"|"light"}>{r.status}</Badge>
            )},
          ]}
          data={restaurants}
          onDelete={(r) => deleteRestaurant(r.id)}
          renderDetail={(r, close) => (
            <div className="px-2 pr-4">
              {/* Cover image */}
              <div className="relative h-36 -mx-2 -mt-2 mb-4 overflow-hidden rounded-t-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.cover} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 overflow-hidden rounded-lg ring-2 ring-white bg-white">
                      <Image width={48} height={48} src={r.logo} alt={r.name} />
                    </div>
                    <div className="text-white">
                      <h4 className="text-lg font-semibold">{r.name}</h4>
                      <p className="text-xs text-white/80">{r.cuisine} · {r.zone}</p>
                    </div>
                  </div>
                  <Badge size="sm" color={statusColor(r.status) as "success"|"warning"|"error"|"light"}>{r.status}</Badge>
                </div>
              </div>

              <p className="text-sm text-gray-500 dark:text-gray-400">Owned by <b className="text-gray-800 dark:text-white/90">{r.owner}</b></p>
              <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-800"><p className="text-xs text-gray-500">Rating</p><p className="text-lg font-bold text-warning-600">★ {r.rating}</p></div>
                <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-800"><p className="text-xs text-gray-500">Commission</p><p className="text-lg font-bold">{r.commission}%</p></div>
                <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-800"><p className="text-xs text-gray-500">Orders (MTD)</p><p className="text-lg font-bold">{r.ordersMonth.toLocaleString()}</p></div>
                <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-800"><p className="text-xs text-gray-500">Prep Time</p><p className="text-lg font-bold">{r.avgPrepTime} min</p></div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                <div>
                  <p className="text-xs uppercase text-gray-500">Today</p>
                  <p className="mt-1 text-xl font-bold text-gray-800 dark:text-white/90">{r.ordersToday} orders</p>
                  <p className="text-sm text-success-600 font-medium">{fmtMoney(r.earnings)}</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-gray-500">Contact</p>
                  <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">{r.email}</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{r.phone}</p>
                </div>
              </div>
              <p className="mt-3 text-xs text-gray-400">Partner since {r.joinedAt}</p>
              <div className="flex justify-end mt-5 gap-3">
                <button onClick={() => { window.open(`https://www.openstreetmap.org/?mlat=5.60&mlon=-0.18#map=13/5.60/-0.18`, "_blank"); toast.info("Opening OpenStreetMap", `Locating ${r.name} in ${r.zone}`); }} className="rounded-lg px-4 py-2.5 text-sm font-medium text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50 dark:ring-gray-700 dark:text-gray-300 dark:hover:bg-gray-800">View on map</button>
                <button onClick={close} className="rounded-lg px-4 py-2.5 text-sm font-medium text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50 dark:ring-gray-700 dark:text-gray-300 dark:hover:bg-gray-800">Close</button>
                {!isReadOnly && (
                  <button onClick={() => { toggleRestaurantStatus(r.id); toast.success("Status updated", `${r.name} has been ${r.status === "Active" ? "suspended" : "activated"}`); close(); }} className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                    {r.status === "Active" ? "Suspend" : "Approve / Activate"}
                  </button>
                )}
              </div>
            </div>
          )}
          rowActions={(r, close) => (
            <>
              <DropdownItem
                onItemClick={() => { toggleRestaurantStatus(r.id); toast.success("Status updated", `${r.name} → ${r.status === "Active" ? "Suspended" : "Active"}`); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
              >
                {r.status === "Active" ? "Suspend" : r.status === "Pending Approval" ? "Approve" : "Reactivate"}
              </DropdownItem>
            </>
          )}
        />
      </div>

      <Modal isOpen={isOpen} onClose={closeModal} className="max-w-[560px] m-4">
        <div className="p-6">
          <h4 className="mb-1 text-xl font-semibold text-gray-800 dark:text-white/90">Add Restaurant</h4>
          <p className="mb-5 text-sm text-gray-500 dark:text-gray-400">Register a new restaurant partner.</p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="md:col-span-2"><Label>Restaurant Name</Label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200" placeholder="e.g. Mama's Kitchen" />
            </div>
            <div><Label>Cuisine</Label>
              <select value={form.cuisine} onChange={(e) => setForm({ ...form, cuisine: e.target.value })}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
                {CUISINES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div><Label>Zone</Label>
              <select value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
                {ZONES.map((z) => <option key={z}>{z}</option>)}
              </select>
            </div>
            <div><Label>Owner Name</Label>
              <input value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200" placeholder="e.g. Kofi Mensah" />
            </div>
            <div><Label>Commission (%)</Label>
              <input type="number" value={form.commission} onChange={(e) => setForm({ ...form, commission: Number(e.target.value) })}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200" />
            </div>
            <div className="md:col-span-2"><Label>Email</Label>
              <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200" placeholder="owner@restaurant.com" />
            </div>
            <div className="md:col-span-2"><Label>Phone</Label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200" placeholder="+233 24 123 4567" />
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button size="sm" variant="outline" onClick={closeModal}>Cancel</Button>
            <Button size="sm" onClick={() => {
              if (!form.name.trim()) { toast.error("Name required", "Please enter a restaurant name"); return; }
              addRestaurant(form);
              toast.success("Restaurant added", `${form.name} is now pending approval`);
              setForm({ name: "", cuisine: "Fast Food", owner: "", email: "", phone: "", zone: "Accra Central", commission: 22 });
              closeModal();
            }}>Add Restaurant</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
