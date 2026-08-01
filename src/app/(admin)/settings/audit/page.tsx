"use client";
import PageHeader from "@/components/delivery/PageHeader";
import DataTableCard from "@/components/delivery/DataTableCard";
import MetricCards from "@/components/delivery/MetricCard";
import Badge from "@/components/ui/badge/Badge";
import { FileIcon, UserIcon, AlertIcon, CheckCircleIcon } from "@/icons";
import { useData } from "@/context/DataContext";

export default function AuditPage() {
  const { audit } = useData();
  return (
    <>
      <PageHeader title="Audit Log" description="Complete log of all admin actions in the system." />
      <MetricCards
        items={[
          { label: "Events (24h)", value: audit.length.toString(), icon: <FileIcon />, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
          { label: "Active Admins", value: "5", icon: <UserIcon />, iconBg: "bg-success-50 dark:bg-success-500/15" },
          { label: "Failed Logins", value: "2", icon: <AlertIcon />, iconBg: "bg-error-50 dark:bg-error-500/15" },
          { label: "Successful Actions", value: (audit.length-2).toString(), icon: <CheckCircleIcon />, iconBg: "bg-blue-light-50 dark:bg-blue-light-500/15" },
        ]}
      />
      <div className="mt-6">
        <DataTableCard
          title="Audit Trail"
          filename="audit-log"
          searchPlaceholder="Search actions..."
          columns={[
            { key: "actor", header: "Actor" },
            { key: "action", header: "Action" },
            { key: "target", header: "Target" },
            { key: "time", header: "Time" },
            { key: "ip", header: "IP Address" },
          ]}
          data={audit.map((e,i)=>({...e, id: `a-${i}`}))}
        />
      </div>
    </>
  );
}
