"use client";
import PageHeader from "@/components/delivery/PageHeader";
import DataTableCard from "@/components/delivery/DataTableCard";
import MetricCards from "@/components/delivery/MetricCard";
import Badge from "@/components/ui/badge/Badge";
import { DropdownItem } from "@/components/ui/dropdown/DropdownItem";
import { ChatIcon, CheckCircleIcon, TimeIcon, BoltIcon } from "@/icons";
import { useData, Ticket } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";

const priorityColor = (p: Ticket["priority"]) =>
  p === "Critical" ? "error" : p === "High" ? "warning" : p === "Medium" ? "primary" : "info";
const statusColor = (s: Ticket["status"]) =>
  s === "Resolved" || s === "Closed" ? "success" : s === "In Progress" ? "info" : "warning";

export default function TicketsPage() {
  const { tickets, resolveTicket, assignTicket, closeTicket, deleteTicket } = useData();
  const toast = useToast();
  const open = tickets.filter((t) => t.status === "Open").length;
  const prog = tickets.filter((t) => t.status === "In Progress").length;
  const res = tickets.filter((t) => t.status === "Resolved").length;

  return (
    <>
      <PageHeader
        title="Support Tickets"
        description="Manage customer support tickets, prioritize issues and track resolution."
      />
      <MetricCards
        items={[
          { label: "Open Tickets", value: open.toString(), icon: <ChatIcon />, iconBg: "bg-warning-50 dark:bg-warning-500/15" },
          { label: "In Progress", value: prog.toString(), icon: <TimeIcon />, iconBg: "bg-brand-50 dark:bg-brand-500/15" },
          { label: "Resolved Today", value: res.toString(), icon: <CheckCircleIcon />, iconBg: "bg-success-50 dark:bg-success-500/15", trend: { direction: "up", value: "14%" } },
          { label: "Avg Response", value: "8 min", icon: <BoltIcon />, iconBg: "bg-blue-light-50 dark:bg-blue-light-500/15", trend: { direction: "down", value: "2 min" } },
        ]}
      />
      <div className="mt-6">
        <DataTableCard<Ticket>
          title="Support Tickets"
          subtitle="All customer support tickets"
          filename="tickets"
          searchPlaceholder="Search tickets..."
          columns={[
            { key: "ticketId", header: "Ticket" },
            { key: "customer", header: "Customer" },
            { key: "subject", header: "Subject" },
            { key: "category", header: "Category", render: (t) => <Badge size="sm" color="light">{t.category}</Badge> },
            { key: "priority", header: "Priority", render: (t) => <Badge size="sm" color={priorityColor(t.priority) as "error"|"warning"|"primary"|"info"}>{t.priority}</Badge> },
            { key: "status", header: "Status", render: (t) => <Badge size="sm" color={statusColor(t.status) as "success"|"info"|"warning"}>{t.status}</Badge> },
            { key: "agent", header: "Agent" },
            { key: "updatedAt", header: "Updated" },
          ]}
          data={tickets}
          onDelete={(t) => deleteTicket(t.id)}
          rowActions={(t, close) => (
            <>
              <DropdownItem
                onItemClick={() => { resolveTicket(t.id); toast.success("Ticket resolved", t.ticketId); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-success-600 hover:bg-success-50 dark:hover:bg-success-500/10"
              >
                Mark Resolved
              </DropdownItem>
              <DropdownItem
                onItemClick={() => { assignTicket(t.id, "You"); toast.info("Ticket assigned", `${t.ticketId} → You`); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
              >
                Assign to me
              </DropdownItem>
              <DropdownItem
                onItemClick={() => { closeTicket(t.id); toast.info("Ticket closed", t.ticketId); close(); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
              >
                Close Ticket
              </DropdownItem>
            </>
          )}
        />
      </div>
    </>
  );
}
