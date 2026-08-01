"use client";
import { useState } from "react";
import { MoreDotIcon } from "@/icons";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import { useToast } from "@/context/ToastContext";

const zones = [
  { name: "Accra Central", orders: 1284, percent: 32, color: "#465FFF" },
  { name: "Tema", orders: 982, percent: 24, color: "#7B61FF" },
  { name: "East Legon", orders: 760, percent: 19, color: "#22C55E" },
  { name: "Osu", orders: 612, percent: 15, color: "#F59E0B" },
  { name: "Spintex", orders: 464, percent: 10, color: "#EF4444" },
];

function downloadCsv(filename: string, headers: string[], rows: string[][]) {
  const csv = [headers.join(","), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(","))].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = `${filename}-${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
}

export default function TopZonesCard() {
  const toast = useToast();
  const [isOpen, setIsOpen] = useState(false);
  function toggleDropdown() { setIsOpen(!isOpen); }
  function closeDropdown() { setIsOpen(false); }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">
      <div className="flex justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Top Delivery Zones</h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Orders by delivery region today</p>
        </div>
        <div className="relative h-fit">
          <button onClick={toggleDropdown} className="dropdown-toggle">
            <MoreDotIcon className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-300" />
          </button>
          <Dropdown isOpen={isOpen} onClose={closeDropdown} className="w-40 p-2">
            <DropdownItem
              onItemClick={() => { toast.info("Zone analytics", "Loading full zone breakdown..."); closeDropdown(); }}
              className="flex w-full font-normal text-left text-gray-500 rounded-lg hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
            >View More</DropdownItem>
            <DropdownItem
              onItemClick={() => {
                downloadCsv("top-zones", ["Zone","Orders","Share %"], zones.map(z => [z.name, String(z.orders), String(z.percent)]));
                toast.success("Exported", "top-zones.csv downloaded");
                closeDropdown();
              }}
              className="flex w-full font-normal text-left text-gray-500 rounded-lg hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
            >Export CSV</DropdownItem>
          </Dropdown>
        </div>
      </div>

      <div className="space-y-5">
        {zones.map((z) => (
          <div key={z.name}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="inline-block w-3 h-3 rounded-full" style={{ background: z.color }}></span>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{z.name}</span>
              </div>
              <span className="text-sm font-semibold text-gray-800 dark:text-white/90">{z.orders.toLocaleString()}</span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full dark:bg-gray-800">
              <div className="h-2 rounded-full" style={{ width: `${z.percent * 3}%`, background: z.color }}></div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500 dark:text-gray-400">Total orders across zones</span>
          <span className="text-sm font-semibold text-gray-800 dark:text-white/90">4,102</span>
        </div>
      </div>
    </div>
  );
}
