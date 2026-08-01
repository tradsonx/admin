"use client";
import PageHeader from "@/components/delivery/PageHeader";
import DataTableCard, { Column } from "@/components/delivery/DataTableCard";
import MetricCards from "@/components/delivery/MetricCard";
import Badge from "@/components/ui/badge/Badge";
import { DropdownItem } from "@/components/ui/dropdown/DropdownItem";
import { GroupIcon, UserIcon, LockIcon, CheckCircleIcon, PlusIcon, EnvelopeIcon } from "@/icons";
import { useData, AdminUser } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";
import { useRbac } from "@/context/RbacContext";
import { Role, ROLE_LABELS } from "@/context/RbacContext";
import Image from "next/image";

export default function UsersPage() {
  const { admins, updateRole } = useData();
  const toast = useToast();
  const { isReadOnly } = useRbac();
  const roles = Object.keys(ROLE_LABELS) as Role[];
  const roleColor = (r: Role) => ROLE_LABELS[r].color as "error"|"success"|"info"|"warning"|"light";
  const columns: Column<AdminUser>[] = [
    { key: "name", header: "User", render: a => (
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 overflow-hidden rounded-full">
          <Image width={40} height={40} src={a.avatar} alt={a.name} />
        </div>
        <div>
          <span className="block font-medium text-gray-800 dark:text-white/90">{a.name}</span>
          <span className="block text-xs text-gray-500 dark:text-gray-400">{a.email}</span>
        </div>
      </div>
    )},
    { key: "role", header: "Role", render: a => <Badge size="sm" color={roleColor(a.role)}>{ROLE_LABELS[a.role].label}</Badge> },
    { key: "lastLogin", header: "Last Login" },
    { key: "status", header: "Status", render: a => <Badge size="sm" color={a.status==="Active"?"success":"warning"}>{a.status}</Badge> },
  ];

  return (
    <>
      <PageHeader title="Users & Roles (RBAC)" description="Manage admin users and assign role-based permissions." />
      <MetricCards
        items={[
          { label: "Total Admins", value: admins.length.toString(), icon: <GroupIcon /> },
          { label: "Super Admins", value: admins.filter(a=>a.role==="super_admin").length.toString(), icon: <LockIcon />, iconBg: "bg-error-50 dark:bg-error-500/15" },
          { label: "Active Now", value: "3", icon: <CheckCircleIcon />, iconBg: "bg-success-50 dark:bg-success-500/15" },
          { label: "Invited", value: admins.filter(a=>a.status==="Invited").length.toString(), icon: <UserIcon />, iconBg: "bg-warning-50 dark:bg-warning-500/15" },
        ]}
      />
      <div className="mt-6">
        <DataTableCard<AdminUser>
          title="Admin Users"
          actionLabel={isReadOnly ? undefined : "Invite User"}
          onAction={() => toast.success("Invitation sent", "Email invite dispatched to the new admin")}
          filename="admin-users"
          searchPlaceholder="Search users..."
          columns={columns}
          data={admins}
          renderDetail={(a, close) => (
            <div className="px-2">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 overflow-hidden rounded-full">
                  <Image width={64} height={64} src={a.avatar} alt={a.name} />
                </div>
                <div>
                  <h4 className="text-2xl font-semibold text-gray-800 dark:text-white/90">{a.name}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{a.email}</p>
                  <div className="mt-2 flex gap-2">
                    <Badge size="sm" color={roleColor(a.role)}>{ROLE_LABELS[a.role].label}</Badge>
                    <Badge size="sm" color={a.status==="Active"?"success":"warning"}>{a.status}</Badge>
                  </div>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Last Login</p>
                  <p className="mt-1 font-medium">{a.lastLogin}</p>
                </div>
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <p className="text-xs uppercase text-gray-500">Role</p>
                  <p className="mt-1 font-medium">{ROLE_LABELS[a.role].label}</p>
                </div>
              </div>
              {!isReadOnly && (
                <div className="mt-6 flex justify-end gap-3">
                  <button onClick={() => { toast.success("Password reset email sent", a.email); close(); }} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
                    <EnvelopeIcon className="size-4" /> Reset Password
                  </button>
                </div>
              )}
            </div>
          )}
          rowActions={(a, close) => !isReadOnly ? (
            <>
              {roles.map(r => (
                <DropdownItem key={r}
                  onItemClick={() => {
                    updateRole(a.id, r);
                    toast.success("Role updated", `${a.name} → ${ROLE_LABELS[r].label}`);
                    close();
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-white/5 ${a.role===r?"bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400":"text-gray-500 dark:text-gray-400"}`}>
                  Set role: {ROLE_LABELS[r].label}
                </DropdownItem>
              ))}
            </>
          ) : undefined}
        />
      </div>
    </>
  );
}
