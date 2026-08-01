"use client";
import React, { createContext, useContext, useState, ReactNode } from "react";

export type Role =
  | "super_admin"
  | "finance_admin"
  | "operations_admin"
  | "support_admin"
  | "viewer";

export const ROLE_LABELS: Record<Role, { label: string; color: string }> = {
  super_admin: { label: "Super Admin", color: "error" },
  finance_admin: { label: "Finance Admin", color: "success" },
  operations_admin: { label: "Operations Admin", color: "info" },
  support_admin: { label: "Support Admin", color: "warning" },
  viewer: { label: "Viewer", color: "light" },
};

// All module keys used in navigation
export type Module =
  // Dashboard
  | "dashboard"
  | "dashboard.map"
  | "dashboard.activity"
  // Orders
  | "orders"
  | "orders.live"
  | "orders.all"
  | "orders.refunds"
  // Customers
  | "customers"
  | "customers.all"
  | "customers.tiers"
  | "customers.reviews"
  // Restaurants
  | "restaurants"
  | "restaurants.all"
  | "restaurants.approvals"
  | "restaurants.payouts"
  | "restaurants.performance"
  // Delivery
  | "delivery"
  | "delivery.live"
  | "delivery.riders"
  | "delivery.zones"
  // Analytics
  | "analytics"
  // Marketing
  | "marketing"
  | "marketing.promotions"
  | "marketing.coupons"
  | "marketing.campaigns"
  // Finance
  | "finance"
  | "finance.transactions"
  | "finance.payouts"
  | "finance.invoices"
  // Support
  | "support"
  | "support.tickets"
  | "support.disputes"
  // Reports
  | "reports"
  // Settings
  | "settings"
  | "settings.general"
  | "settings.users"
  | "settings.audit"
  // Notifications
  | "notifications";

// Role -> allowed modules.
// Parent module automatically grants access to its children (checked via prefix in sidebar).
export const ROLE_PERMISSIONS: Record<Role, Module[]> = {
  super_admin: [
    "dashboard","dashboard.map","dashboard.activity",
    "orders","orders.live","orders.all","orders.refunds",
    "customers","customers.all","customers.tiers","customers.reviews",
    "restaurants","restaurants.all","restaurants.approvals","restaurants.payouts","restaurants.performance",
    "delivery","delivery.live","delivery.riders","delivery.zones",
    "analytics",
    "marketing","marketing.promotions","marketing.coupons","marketing.campaigns",
    "finance","finance.transactions","finance.payouts","finance.invoices",
    "support","support.tickets","support.disputes",
    "reports",
    "settings","settings.general","settings.users","settings.audit",
    "notifications",
  ],
  finance_admin: [
    "dashboard",
    "analytics",
    "restaurants","restaurants.payouts","restaurants.performance",
    "finance","finance.transactions","finance.payouts","finance.invoices",
    "reports",
    "settings","settings.general",
    "notifications",
  ],
  operations_admin: [
    "dashboard","dashboard.map","dashboard.activity",
    "orders","orders.live","orders.all","orders.refunds",
    "restaurants","restaurants.all","restaurants.approvals",
    "delivery","delivery.live","delivery.riders","delivery.zones",
    "marketing","marketing.promotions","marketing.coupons","marketing.campaigns",
    "analytics",
    "notifications",
  ],
  support_admin: [
    "dashboard",
    "customers","customers.all","customers.tiers","customers.reviews",
    "orders","orders.all","orders.refunds",
    "support","support.tickets","support.disputes",
    "notifications",
  ],
  viewer: [
    "dashboard","dashboard.map","dashboard.activity",
    "orders","orders.all","orders.live",
    "customers","customers.all",
    "restaurants","restaurants.all","restaurants.performance",
    "delivery","delivery.live","delivery.riders",
    "analytics",
    "marketing","marketing.promotions",
    "finance","finance.transactions",
    "support","support.tickets",
    "reports",
    "notifications",
    // settings excluded
  ],
};

interface RbacContextValue {
  role: Role;
  setRole: (r: Role) => void;
  can: (m: Module) => boolean;
  isReadOnly: boolean;
}

const RbacContext = createContext<RbacContextValue | undefined>(undefined);

export function RbacProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("super_admin");
  const can = (m: Module) => {
    const allowed = ROLE_PERMISSIONS[role];
    if (allowed.includes(m)) return true;
    // Also allow access if parent of a dotted child is allowed
    const parts = m.split(".");
    for (let i = 1; i < parts.length; i++) {
      const parent = parts.slice(0, i).join(".") as Module;
      if (allowed.includes(parent)) return true;
    }
    return false;
  };
  const isReadOnly = role === "viewer";
  return (
    <RbacContext.Provider value={{ role, setRole, can, isReadOnly }}>
      {children}
    </RbacContext.Provider>
  );
}

export function useRbac() {
  const ctx = useContext(RbacContext);
  if (!ctx) throw new Error("useRbac must be used within RbacProvider");
  return ctx;
}
