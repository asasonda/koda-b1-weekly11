import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { DataTable } from "../../components/ui/DataTable";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { EmptyState } from "../../components/ui/EmptyState";
import { MOCK_TICKETS } from "../../data/mockData";

const STATUS_TABS = [
  { key: "ALL", label: "All" },
  { key: "OPEN", label: "Open" },
  { key: "IN_PROGRESS", label: "In Progress" },
  { key: "ON_HOLD", label: "On Hold" },
  { key: "RESOLVED", label: "Resolved" },
  { key: "CLOSED", label: "Closed" },
  { key: "CANCELLED", label: "Cancelled" },
];

export function MyTicketsPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [approvalFilter, setApprovalFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");

  const filtered = useMemo(() => {
    return MOCK_TICKETS.filter((t) => {
      if (tab !== "ALL" && t.status !== tab) return false;
      if (approvalFilter && t.approvalStatus !== approvalFilter) return false;
      if (priorityFilter && t.priority !== priorityFilter) return false;
      const q = search.trim().toLowerCase();
      if (
        q &&
        !t.id.toLowerCase().includes(q) &&
        !t.title.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [tab, search, approvalFilter, priorityFilter]);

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
      breadcrumbs={[{ label: "Workspace" }, { label: "My Tickets" }]}
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
            My Tickets
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Find and track requests you've submitted.
          </p>
        </div>

        <Button onClick={() => navigate("/requester/tickets/new")}>
          <Plus className="h-4 w-4" />
          Create Ticket
        </Button>
      </div>

      <section className="mb-5 space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
          {STATUS_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === t.key
                  ? "bg-[#EEF2FF] text-[#2563EB]"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <Input
            icon={Search}
            placeholder="Search by ticket number or title"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            containerClassName="flex-1"
          />
          <Select
            placeholder="Approval status"
            value={approvalFilter}
            onChange={(e) => setApprovalFilter(e.target.value)}
            options={[
              { value: "NOT_REQUIRED", label: "Not Required" },
              { value: "PENDING", label: "Awaiting Approval" },
              { value: "APPROVED", label: "Approved" },
              { value: "REJECTED", label: "Rejected" },
            ]}
            containerClassName="lg:w-44"
          />
          <Select
            placeholder="Priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            options={[
              { value: "LOW", label: "Low" },
              { value: "MEDIUM", label: "Medium" },
              { value: "HIGH", label: "High" },
              { value: "URGENT", label: "Urgent" },
            ]}
            containerClassName="lg:w-36"
          />
        </div>
      </section>

      {filtered.length === 0 ? (
        <EmptyState
          title="No tickets found"
          description="Try clearing your search or status filter to view your tickets."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setTab("ALL");
                setSearch("");
                setApprovalFilter("");
                setPriorityFilter("");
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="px-5 pt-5 pb-4">
            <h2 className="text-base font-bold text-slate-900">
              All your tickets
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Updates on tickets you submitted.
            </p>
          </div>

          <div className="space-y-3 px-4 pb-4 md:hidden">
            {filtered.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => navigate(`/requester/tickets/${t.id}`)}
                className="w-full rounded-xl border border-slate-200 bg-white p-4 text-left"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#2563EB]">{t.id}</span>
                  <span className="text-slate-500">{t.category}</span>
                </div>
                <p className="mt-1 text-[15px] font-bold text-slate-900">
                  {t.title}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <StatusBadge status={t.priority} />
                  <StatusBadge status={t.status} />
                  <StatusBadge status={t.approvalStatus} />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {t.assignee || "Unassigned"} · {t.updatedShort} WIB
                </p>
              </button>
            ))}
          </div>

          <div className="hidden md:block [&>div]:rounded-t-none [&>div]:border-x-0 [&>div]:border-b-0">
            <DataTable
              columns={columns}
              data={filtered}
              rowKey="id"
              footer={
                <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
                  <span>Showing 1–{filtered.length} of {filtered.length} · 22 Dec 2026</span>
                  <span className="font-semibold text-slate-700">1</span>
                </div>
              }
            />
          </div>
        </section>
      )}
    </DashboardLayout>
  );
}
