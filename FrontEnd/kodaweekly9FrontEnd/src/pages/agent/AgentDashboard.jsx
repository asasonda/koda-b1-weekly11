import { useNavigate } from "react-router-dom";
import { Ticket, Inbox, PlayCircle, CheckCircle2, ArrowRight } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { StatCard } from "../../components/ui/StatCard";
import { Button } from "../../components/ui/Button";
import { DataTable } from "../../components/ui/DataTable";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { MOCK_TICKETS } from "../../data/mockData";

export function AgentDashboard() {
  const navigate = useNavigate();
  const assigned = MOCK_TICKETS.filter((t) => t.assignee === "Bayu");

  const stats = [
    {
      label: "Assigned Tickets",
      value: String(assigned.length).padStart(2, "0"),
      icon: Ticket,
    },
    {
      label: "Open",
      value: String(assigned.filter((t) => t.status === "OPEN").length).padStart(2, "0"),
      icon: Inbox,
    },
    {
      label: "In Progress",
      value: String(assigned.filter((t) => t.status === "IN_PROGRESS").length).padStart(2, "0"),
      icon: PlayCircle,
    },
    {
      label: "Resolved",
      value: String(assigned.filter((t) => t.status === "RESOLVED").length).padStart(2, "0"),
      icon: CheckCircle2,
    },
  ];

  const columns = [
    {
      key: "id",
      label: "Ticket",
      render: (row) => (
        <button
          type="button"
          onClick={() => navigate(`/agent/tickets/${row.id}`)}
          className="font-semibold text-[#2563EB] hover:underline"
        >
          {row.id}
        </button>
      ),
    },
    { key: "title", label: "Title", className: "font-semibold text-slate-900" },
    { key: "category", label: "Category" },
    {
      key: "priority",
      label: "Priority",
      render: (row) => <StatusBadge status={row.priority} />,
    },
    {
      key: "status",
      label: "Ticket Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "approvalStatus",
      label: "Approval Status",
      render: (row) => <StatusBadge status={row.approvalStatus} />,
    },
    { key: "updatedShort", label: "Updated (WIB)" },
    {
      key: "action",
      label: "Action",
      render: (row) => (
        <button
          type="button"
          onClick={() => navigate(`/agent/tickets/${row.id}`)}
          className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
        >
          Open
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      ),
    },
  ];

  return (
    <DashboardLayout
      role="agent"
      breadcrumbs={[{ label: "Workspace" }, { label: "Dashboard" }]}
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
            Agent Workspace
          </p>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome, Bayu. Here's your assigned work.
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={() => navigate("/agent/tickets")}
        >
          My Assigned Tickets
        </Button>
      </div>

      <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {stats.map((s) => (
          <StatCard
            key={s.label}
            icon={s.icon}
            value={s.value}
            label={s.label}
          />
        ))}
      </section>

      <section className="mb-5 md:hidden">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-bold text-slate-900">Assigned work</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Review the tickets assigned to you.
          </p>
          <Button
            className="mt-3 w-full"
            onClick={() => navigate("/agent/tickets")}
          >
            My Assigned Tickets
          </Button>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Assigned Tickets
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Active tickets routed and assigned to you.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/agent/tickets")}
            className="text-xs font-semibold text-[#2563EB] hover:underline"
          >
            View all
          </button>
        </div>

        <DataTable
          columns={columns}
          data={assigned}
          rowKey="id"
          emptyMessage="No tickets assigned to you yet."
        />
      </section>
    </DashboardLayout>
  );
}
