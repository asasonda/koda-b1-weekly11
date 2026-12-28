import { useNavigate } from "react-router-dom";
import {
  Ticket,
  Inbox,
  ClipboardCheck,
  PlayCircle,
  ArrowRight,
} from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { StatCard } from "../../components/ui/StatCard";
import { Button } from "../../components/ui/Button";
import { DataTable } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { MOCK_APPROVALS, MOCK_TICKETS } from "../../data/mockData";

export function SupervisorDashboard() {
  const navigate = useNavigate();

  const openCount = MOCK_TICKETS.filter((t) => t.status === "OPEN").length;
  const unassignedCount = MOCK_TICKETS.filter((t) => !t.assignee).length;
  const pendingApprovals = MOCK_APPROVALS.filter(
    (a) => a.approvalStatus === "PENDING"
  );
  const inProgressCount = MOCK_TICKETS.filter(
    (t) => t.status === "IN_PROGRESS"
  ).length;

  const stats = [
    {
      label: "Team Open Tickets",
      value: String(openCount).padStart(2, "0"),
      icon: Ticket,
      tone: "blue",
    },
    {
      label: "Unassigned",
      value: String(unassignedCount).padStart(2, "0"),
      icon: Inbox,
      tone: "blue",
    },
    {
      label: "Pending Approvals",
      value: String(pendingApprovals.length).padStart(2, "0"),
      icon: ClipboardCheck,
      tone: "amber",
    },
    {
      label: "In Progress",
      value: String(inProgressCount).padStart(2, "0"),
      icon: PlayCircle,
      tone: "blue",
    },
  ];

  const queueRows = [MOCK_TICKETS[3], MOCK_TICKETS[1], MOCK_TICKETS[0]];

  const columns = [
    {
      key: "ticket",
      label: "Ticket",
      render: (row) => (
        <div>
          <button
            type="button"
            onClick={() => navigate(`/supervisor/tickets/${row.id}`)}
            className="font-semibold text-[#2563EB] hover:underline"
          >
            {row.id}
          </button>
          <p className="font-semibold text-slate-900">{row.title}</p>
        </div>
      ),
    },
    { key: "category", label: "Category" },
    {
      key: "priority",
      label: "Priority",
      render: (row) => <StatusBadge status={row.priority} />,
    },
    {
      key: "status",
      label: "Ticket status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "approvalStatus",
      label: "Approval status",
      render: (row) => <StatusBadge status={row.approvalStatus} />,
    },
    {
      key: "assignee",
      label: "Assignee",
      render: (row) => (
        <span className={row.assignee ? "font-medium text-slate-900" : "text-slate-500"}>
          {row.assignee || "Unassigned"}
        </span>
      ),
    },
    { key: "createdShort", label: "Created at", sortable: true },
    {
      key: "action",
      label: "Action",
      render: (row) => (
        <div className="flex flex-col items-start gap-0.5">
          <button
            type="button"
            onClick={() => navigate(`/supervisor/tickets/${row.id}`)}
            className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
          >
            View
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          {!row.assignee && row.approvalStatus !== "PENDING" && row.approvalStatus !== "REJECTED" && (
            <button
              type="button"
              onClick={() => navigate(`/supervisor/tickets/${row.id}`)}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Assign
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      role="supervisor"
      unreadCount={pendingApprovals.length}
      breadcrumbs={[{ label: "Workspace" }, { label: "Dashboard" }]}
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
            Supervisor Workspace
          </p>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor tickets, assign work, and review requests for IT Support.
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={() => navigate("/supervisor/tickets")}
        >
          View Team Tickets
        </Button>
      </div>

      <section className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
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

      <section className="mb-7">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Approval Queue
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Requests that need a decision in your team.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/supervisor/approvals")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
          >
            View all approvals
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {pendingApprovals.length > 0 ? (
          <div className="space-y-3">
            {pendingApprovals.map((ap) => (
              <div
                key={ap.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4"
              >
                <div>
                  <p className="text-xs font-bold text-[#2563EB]">{ap.id}</p>
                  <p className="mt-0.5 text-[15px] font-bold text-slate-900">
                    {ap.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {ap.requester} · {ap.category} · {ap.requestedAt}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={ap.approvalStatus} />
                  <Button
                    onClick={() => navigate(`/supervisor/approvals/${ap.id}`)}
                  >
                    Review Approval
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-6 text-center text-xs text-slate-500">
            No pending approvals right now.
          </div>
        )}
      </section>

      <section className="mb-5 md:hidden">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-bold text-slate-900">Team actions</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {pendingApprovals.length} request awaiting an approval decision.
          </p>
          <div className="mt-3 space-y-2">
            <Button
              className="w-full"
              onClick={() => navigate("/supervisor/approvals")}
            >
              Approval Requests
            </Button>
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => navigate("/supervisor/reports")}
            >
              Reports
            </Button>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Team Ticket Queue
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Recent tickets in your support team.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/supervisor/tickets")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
          >
            View all team tickets
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <DataTable
          columns={columns}
          data={queueRows}
          rowKey="id"
          footer={
            <Pagination
              page={1}
              pageSize={10}
              total={queueRows.length}
              itemLabel="tickets"
            />
          }
        />
      </section>
    </DashboardLayout>
  );
}
