import { useNavigate } from "react-router-dom";
import {
  Ticket,
  Inbox,
  PlayCircle,
  ClipboardCheck,
  Plus,
  ArrowRight,
} from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { StatCard } from "../../components/ui/StatCard";
import { Button } from "../../components/ui/Button";
import { DataTable } from "../../components/ui/DataTable";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { MOCK_TICKETS } from "../../data/mockData";

export function RequesterDashboard() {
  const navigate = useNavigate();

  const stats = [
    {
      label: "Total My Tickets",
      value: String(MOCK_TICKETS.length).padStart(2, "0"),
      icon: Ticket,
      tone: "blue",
    },
    {
      label: "Open",
      value: String(MOCK_TICKETS.filter((t) => t.status === "OPEN").length).padStart(2, "0"),
      icon: Inbox,
      tone: "blue",
    },
    {
      label: "In Progress",
      value: String(MOCK_TICKETS.filter((t) => t.status === "IN_PROGRESS").length).padStart(2, "0"),
      icon: PlayCircle,
      tone: "blue",
    },
    {
      label: "Awaiting Approval",
      value: String(
        MOCK_TICKETS.filter((t) => t.approvalStatus === "PENDING").length
      ).padStart(2, "0"),
      icon: ClipboardCheck,
      tone: "amber",
    },
  ];

  const columns = [
    {
      key: "id",
      label: "Ticket",
      render: (row) => (
        <button
          type="button"
          onClick={() => navigate(`/requester/tickets/${row.id}`)}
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
    {
      key: "assignee",
      label: "Assignee",
      render: (row) => row.assignee || "Unassigned",
    },
    { key: "updatedShort", label: "Updated (WIB)" },
  ];

  return (
    <DashboardLayout
      role="requester"
      unreadCount={2}
      breadcrumbs={[{ label: "Workspace" }, { label: "Dashboard" }]}
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
            Good morning, Rani.
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your requests and see what needs your attention.
          </p>
        </div>

        <Button onClick={() => navigate("/requester/tickets/new")}>
          <Plus className="h-4 w-4" />
          Create Ticket
        </Button>
      </div>

      <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {stats.map((s) => (
          <StatCard
            key={s.label}
            icon={s.icon}
            value={s.value}
            label={s.label}
            tone={s.tone}
          />
        ))}
      </section>

      <section className="mb-6 rounded-xl border border-slate-200 bg-white">
        <div className="flex items-end justify-between gap-4 px-5 pt-5 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Recent My Tickets
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Updates on tickets you submitted.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/requester/tickets")}
            className="text-xs font-semibold text-[#2563EB] hover:underline"
          >
            View all
          </button>
        </div>

        <div className="[&>div]:rounded-t-none [&>div]:border-x-0 [&>div]:border-b-0">
          <DataTable
            columns={columns}
            data={MOCK_TICKETS}
            rowKey="id"
            footer={
              <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
                <span>Showing 1–{MOCK_TICKETS.length} of {MOCK_TICKETS.length} · 22 Dec 2026</span>
                <span className="font-semibold text-slate-700">1</span>
              </div>
            }
          />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-[15px] font-bold text-slate-900">
            Resolution to review
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Bayu resolved KD-0502. Confirm or reopen the request after checking
            VPN access.
          </p>
          <button
            type="button"
            onClick={() => navigate("/requester/tickets/KD-0502")}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Review KD-0502
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-[15px] font-bold text-slate-900">Need a hand?</h3>
          <p className="mt-1 text-xs text-slate-500">
            Start a request for hardware, access or other internal support.
          </p>
          <button
            type="button"
            onClick={() => navigate("/requester/tickets/new")}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Create a ticket
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>
    </DashboardLayout>
  );
}
