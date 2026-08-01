"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "../context/SidebarContext";
import { useRbac, ROLE_LABELS, Module } from "../context/RbacContext";
import {
  GridIcon,
  ListIcon,
  TableIcon,
  PieChartIcon,
  BellIcon,
  HorizontaLDots,
  GroupIcon,
  BoxIcon,
  PlugInIcon,
  DocsIcon,
  ChatIcon,
  PaperPlaneIcon,
  ChevronDownIcon,
  LockIcon,
  DollarLineIcon,
  BoltIcon,
  FileIcon,
  CheckCircleIcon,
} from "../icons/index";
import Badge from "@/components/ui/badge/Badge";

type NavItem = {
  key: Module;
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; key: Module }[];
};

const ALL_NAV: NavItem[] = [
  {
    key: "dashboard",
    name: "Dashboard",
    icon: <GridIcon />,
    subItems: [
      { name: "Overview", path: "/", key: "dashboard" },
      { name: "Live Map", path: "/delivery/live", key: "dashboard.map" },
      { name: "Live Activity", path: "/notifications", key: "dashboard.activity" },
    ],
  },
  {
    key: "orders",
    name: "Orders",
    icon: <ListIcon />,
    subItems: [
      { name: "All Orders", path: "/orders", key: "orders.all" },
      { name: "Live Orders", path: "/orders/live", key: "orders.live" },
      { name: "Refunds & Cancellations", path: "/orders/refunds", key: "orders.refunds" },
    ],
  },
  {
    key: "customers",
    name: "Customers",
    icon: <GroupIcon />,
    subItems: [
      { name: "All Customers", path: "/customers", key: "customers.all" },
      { name: "Tiers & Segments", path: "/customers/tiers", key: "customers.tiers" },
      { name: "Reviews & Ratings", path: "/customers/reviews", key: "customers.reviews" },
    ],
  },
  {
    key: "restaurants",
    name: "Restaurants",
    icon: <BoxIcon />,
    subItems: [
      { name: "All Restaurants", path: "/restaurants", key: "restaurants.all" },
      { name: "Pending Approvals", path: "/restaurants/approvals", key: "restaurants.approvals" },
      { name: "Performance", path: "/restaurants/performance", key: "restaurants.performance" },
      { name: "Restaurant Payouts", path: "/restaurants/payouts", key: "restaurants.payouts" },
    ],
  },
  {
    key: "delivery",
    name: "Delivery",
    icon: <PaperPlaneIcon />,
    subItems: [
      { name: "Live Map", path: "/delivery/live", key: "delivery.live" },
      { name: "Riders & Fleet", path: "/delivery/riders", key: "delivery.riders" },
      { name: "Zones & Geofencing", path: "/delivery/zones", key: "delivery.zones" },
    ],
  },
  {
    key: "marketing",
    name: "Marketing",
    icon: <BoltIcon />,
    subItems: [
      { name: "Promotions", path: "/marketing/promotions", key: "marketing.promotions" },
      { name: "Coupons & Discounts", path: "/marketing/coupons", key: "marketing.coupons" },
      { name: "Campaigns", path: "/marketing/campaigns", key: "marketing.campaigns" },
    ],
  },
  {
    key: "finance",
    name: "Finance",
    icon: <DollarLineIcon />,
    subItems: [
      { name: "Transactions", path: "/finance/transactions", key: "finance.transactions" },
      { name: "Payouts", path: "/finance/payouts", key: "finance.payouts" },
      { name: "Invoices", path: "/finance/invoices", key: "finance.invoices" },
    ],
  },
  {
    key: "analytics",
    name: "Analytics",
    icon: <PieChartIcon />,
    path: "/analytics",
  },
  {
    key: "support",
    name: "Support",
    icon: <ChatIcon />,
    subItems: [
      { name: "Tickets", path: "/support/tickets", key: "support.tickets" },
      { name: "Disputes", path: "/support/disputes", key: "support.disputes" },
    ],
  },
  {
    key: "reports",
    name: "Reports",
    icon: <DocsIcon />,
    path: "/reports",
  },
  {
    key: "notifications",
    name: "Notifications",
    icon: <BellIcon />,
    path: "/notifications",
  },
  {
    key: "settings",
    name: "Settings",
    icon: <PlugInIcon />,
    subItems: [
      { name: "General", path: "/settings/general", key: "settings.general" },
      { name: "Users & Roles", path: "/settings/users", key: "settings.users" },
      { name: "Audit Log", path: "/settings/audit", key: "settings.audit" },
    ],
  },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const { role, can, isReadOnly } = useRbac();
  const pathname = usePathname();

  // Filter top-level items by RBAC, and filter subItems
  const visibleItems = ALL_NAV.filter((n) => can(n.key)).map((n) => ({
    ...n,
    subItems: n.subItems ? n.subItems.filter((s) => can(s.key)) : undefined,
  })).filter((n) => n.path || (n.subItems && n.subItems.length > 0));

  const [openSubmenu, setOpenSubmenu] = useState<{ index: number } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>({});
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const isActive = useCallback((path: string) => path === pathname, [pathname]);

  // Auto-open submenu for active route
  useEffect(() => {
    let matchedIdx: number | null = null;
    visibleItems.forEach((nav, idx) => {
      if (nav.subItems?.some((s) => isActive(s.path))) matchedIdx = idx;
      if (nav.path && isActive(nav.path)) matchedIdx = idx;
    });
    // Only update if the matched index has actually changed
    setOpenSubmenu((prev) => {
      if (matchedIdx === null) return prev;
      if (prev?.index === matchedIdx) return prev;
      return { index: matchedIdx };
    });
  }, [pathname, visibleItems, isActive]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((p) => ({ ...p, [key]: subMenuRefs.current[key]?.scrollHeight || 0 }));
      }
    }
  }, [openSubmenu]);

  // Close submenus when role changes
  useEffect(() => { setOpenSubmenu(null); }, [role]);

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
        ${isExpanded || isMobileOpen ? "w-[290px]" : isHovered ? "w-[290px]" : "w-[90px]"}
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-8 flex ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"}`}
      >
        <Link href="/">
          {isExpanded || isHovered || isMobileOpen ? (
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white font-bold text-lg">
                U
              </div>
              <div>
                <p className="text-base font-bold text-gray-800 dark:text-white/90 leading-tight">
                  UberEats
                </p>
                <p className="text-[10px] uppercase tracking-wider text-gray-500 dark:text-gray-400 leading-tight">
                  Super Admin
                </p>
              </div>
            </div>
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white font-bold text-lg">
              U
            </div>
          )}
        </Link>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                  !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? "Menu" : <HorizontaLDots />}
              </h2>
              <ul className="flex flex-col gap-4">
                {visibleItems.map((nav, index) => (
                  <li key={nav.key}>
                    {nav.subItems && nav.subItems.length > 0 ? (
                      <>
                        <button
                          onClick={() =>
                            setOpenSubmenu(
                              openSubmenu?.index === index ? null : { index }
                            )
                          }
                          className={`menu-item group ${
                            openSubmenu?.index === index
                              ? "menu-item-active"
                              : "menu-item-inactive"
                          } cursor-pointer ${
                            !isExpanded && !isHovered
                              ? "lg:justify-center"
                              : "lg:justify-start"
                          }`}
                        >
                          <span
                            className={`${
                              openSubmenu?.index === index
                                ? "menu-item-icon-active"
                                : "menu-item-icon-inactive"
                            }`}
                          >
                            {nav.icon}
                          </span>
                          {(isExpanded || isHovered || isMobileOpen) && (
                            <span className="menu-item-text">{nav.name}</span>
                          )}
                          {(isExpanded || isHovered || isMobileOpen) && (
                            <ChevronDownIcon
                              className={`ml-auto w-5 h-5 transition-transform duration-200 ${
                                openSubmenu?.index === index
                                  ? "rotate-180 text-brand-500"
                                  : ""
                              }`}
                            />
                          )}
                        </button>
                        {(isExpanded || isHovered || isMobileOpen) && (
                          <div
                            ref={(el) => { subMenuRefs.current[`${index}`] = el; }}
                            className="overflow-hidden transition-all duration-300"
                            style={{
                              height:
                                openSubmenu?.index === index
                                  ? `${subMenuHeight[`${index}`]}px`
                                  : "0px",
                            }}
                          >
                            <ul className="mt-2 space-y-1 ml-9">
                              {nav.subItems.map((s) => (
                                <li key={s.key}>
                                  <Link
                                    href={s.path}
                                    className={`menu-dropdown-item ${
                                      isActive(s.path)
                                        ? "menu-dropdown-item-active"
                                        : "menu-dropdown-item-inactive"
                                    }`}
                                  >
                                    {s.name}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </>
                    ) : (
                      nav.path && (
                        <Link
                          href={nav.path}
                          className={`menu-item group ${
                            isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
                          }`}
                        >
                          <span
                            className={`${
                              isActive(nav.path)
                                ? "menu-item-icon-active"
                                : "menu-item-icon-inactive"
                            }`}
                          >
                            {nav.icon}
                          </span>
                          {(isExpanded || isHovered || isMobileOpen) && (
                            <span className="menu-item-text">{nav.name}</span>
                          )}
                        </Link>
                      )
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </nav>

        {isExpanded || isHovered || isMobileOpen ? (
          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-white/[0.03] mb-6">
            <div className="flex items-center gap-2 mb-2">
              <LockIcon className="text-gray-500 dark:text-gray-400" />
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Your Role
              </p>
            </div>
            <Badge
              color={
                ROLE_LABELS[role].color as
                  | "error"
                  | "success"
                  | "info"
                  | "warning"
                  | "light"
              }
              size="sm"
            >
              {ROLE_LABELS[role].label}
              {isReadOnly && " (read-only)"}
            </Badge>
            <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
              {isReadOnly
                ? "You have read-only access to available modules. Buttons are disabled."
                : "Switch roles from the header badge to preview other access levels."}
            </p>
          </div>
        ) : null}
      </div>
    </aside>
  );
};

export default AppSidebar;
