"use client";
import React, { useState } from "react";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import Badge from "../ui/badge/Badge";
import { ChevronDownIcon } from "@/icons";
import { Role, ROLE_LABELS, useRbac } from "@/context/RbacContext";
import { useToast } from "@/context/ToastContext";

export default function RoleSwitcher() {
  const { role, setRole } = useRbac();
  const toast = useToast();
  const [isOpen, setIsOpen] = useState(false);

  function toggleDropdown() {
    setIsOpen(!isOpen);
  }
  function closeDropdown() {
    setIsOpen(false);
  }

  const current = ROLE_LABELS[role];

  return (
    <div className="relative">
      <button
        onClick={toggleDropdown}
        className="dropdown-toggle inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/[0.03]"
      >
        <Badge color={current.color as "error" | "success" | "info" | "warning" | "light"} size="sm">
          {current.label}
        </Badge>
        <ChevronDownIcon className="text-gray-500 dark:text-gray-400" />
      </button>
      <Dropdown
        isOpen={isOpen}
        onClose={closeDropdown}
        className="absolute -right-6 mt-2 w-56 p-2"
      >
        {(Object.keys(ROLE_LABELS) as Role[]).map((r) => {
          const rl = ROLE_LABELS[r];
          return (
            <DropdownItem
              key={r}
              onItemClick={() => {
                setRole(r);
                toast.info("Role switched", `You are now viewing as ${rl.label}`);
                closeDropdown();
              }}
              className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
            >
              <span className="text-sm font-medium">{rl.label}</span>
              <Badge color={rl.color as "error" | "success" | "info" | "warning" | "light"} size="sm">
                {role === r ? "Active" : "Switch"}
              </Badge>
            </DropdownItem>
          );
        })}
      </Dropdown>
    </div>
  );
}
