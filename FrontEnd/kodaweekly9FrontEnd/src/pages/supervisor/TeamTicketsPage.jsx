import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Button } from "../../components/ui/Button";
import { DataTable } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { Modal } from "../../components/ui/Modal";
import { MOCK_TICKETS } from "../../data/mockData";

const STATUS_TABS = [
  { key: "ALL", label: "All" },
  { key: "OPEN", label: "Open" },
  { key: "IN_PROGRESS", label: "In Progress" },
  { key: "ON_HOLD", label: "On Hold" },
  { key: "RESOLVED", label: "Resolved" },
  { key: "CLOSED", label: "Closed" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "UNASSIGNED", label: "Unassigned" },
];

export function TeamTicketsPage() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState(MOCK_TICKETS);
  const [tab, setTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [assignTicket, setAssignTicket] = useState(null);
  const [selectedAgent, setSelectedAgent] = useState("Bayu");

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      if (tab === "UNASSIGNED" && t.assignee) return false;
      if (tab !== "ALL" && tab !== "UNASSIGNED" && t.status !== tab) return false;
      const q = search.trim().toLowerCase();
      if (
        q &&
        !t.id.toLowerCase().includes(q) &&
        !t.title.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (categoryFilter && t.category !== categoryFilter) return false;
      return true;
    });
  }, [tickets, tab, search, categoryFilter]);

  const ordered = [...filtered].reverse();
  const paged = ordered.slice((page - 1) * pageSize, page * pageSize);

  const confirmAssign = () => {
    if (!assignTicket || !selectedAgent) return;
    setTickets((prev) =>
      prev.map((t) =>
        t.id === assignTicket.id ? { ...t, assignee: selectedAgent } : t
      )
    );
    setAssignTicket(null);
  };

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
          {!row.assignee &&
            row.approvalStatus !== "PENDING" &&
            row.approvalStatus !== "REJECTED" && (
              <button
                type="button"
                onClick={() => {
                  setAssignTicket(row);
                  setSelectedAgent("Bayu");
                }}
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
      unreadCount={1}
      breadcrumbs={[{ label: "Workspace" }, { label: "Team Tickets" }]}
    >
      <div className="mb-5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
          IT Support / Team Queue
        </p>
        <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
          Team Tickets
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review ticket status and assign eligible members of your support team.
        </p>
      </div>

      <section className="mb-5 space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <Input
            icon={Search}
            placeholder="Search team tickets..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            containerClassName="flex-1"
          />
          <div className="flex flex-wrap gap-2">
            <Select
              placeholder="Category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              options={["Hardware Repair", "Access Request", "Asset Request"]}
              containerClassName="w-40"
            />
            <Select
              value="IT Support"
              disabled
              options={["IT Support"]}
              containerClassName="w-36"
            />
            <Select
              placeholder="Date range"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              options={["Today", "Last 7 days", "Last 30 days"]}
              containerClassName="w-36"
            />
          </div>
        </div>

        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto pt-1">
          {STATUS_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setTab(t.key);
                setPage(1);
              }}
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
      </section>

      <DataTable
        columns={columns}
        data={paged}
        rowKey="id"
        emptyMessage="No tickets match your current filters."
        footer={
          <Pagination
            page={page}
            pageSize={pageSize}
            total={filtered.length}
            itemLabel="tickets"
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        }
      />

      <Modal
        open={Boolean(assignTicket)}
        onClose={() => setAssignTicket(null)}
        title="Assign Agent"
        subtitle={
          assignTicket
            ? `Select an eligible IT Support member for ${assignTicket.id}.`
            : ""
        }
        maxWidth="max-w-[440px]"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignTicket(null)}>
              Cancel
            </Button>
            <Button onClick={confirmAssign}>Assign Agent</Button>
          </>
        }
      >
        <Select
          id="assignAgent"
          label="Support Team Member"
          required
          value={selectedAgent}
          onChange={(e) => setSelectedAgent(e.target.value)}
          options={[
            { value: "Bayu", label: "Bayu (Agent · IT Support)" },
            { value: "Dimas", label: "Dimas (Supervisor · IT Support)" },
          ]}
        />
      </Modal>
    </DashboardLayout>
  );
}
