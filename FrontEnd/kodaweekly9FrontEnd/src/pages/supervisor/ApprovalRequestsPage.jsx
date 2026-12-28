import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { DataTable } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { EmptyState } from "../../components/ui/EmptyState";
import { MOCK_APPROVALS } from "../../data/mockData";

const TABS = [
  { key: "PENDING", label: "Pending" },
  { key: "APPROVED", label: "Approved" },
  { key: "REJECTED", label: "Rejected" },
  { key: "ALL", label: "All" },
];

export function ApprovalRequestsPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("PENDING");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtered = useMemo(() => {
    return MOCK_APPROVALS.filter((a) => {
      if (tab !== "ALL" && a.approvalStatus !== tab) return false;
      const q = search.trim().toLowerCase();
      if (
        q &&
        !a.ticketId.toLowerCase().includes(q) &&
        !a.title.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (categoryFilter && a.category !== categoryFilter) return false;
      return true;
    });
  }, [tab, search, categoryFilter]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const columns = [
    {
      key: "ticket",
      label: "Ticket",
      render: (row) => (
        <div>
          <button
            type="button"
            onClick={() => navigate(`/supervisor/approvals/${row.id}`)}
            className="font-semibold text-[#2563EB] hover:underline"
          >
            {row.ticketId}
          </button>
          <p className="font-semibold text-slate-900">{row.title}</p>
        </div>
      ),
    },
    { key: "requester", label: "Requester" },
    {
      key: "category",
      label: "Category / Team",
      render: (row) => (
        <div>
          <p className="font-medium text-slate-800">{row.category}</p>
          <p className="text-[11px] text-slate-500">{row.supportTeam}</p>
        </div>
      ),
    },
    {
      key: "approvalStatus",
      label: "Approval status",
      render: (row) => <StatusBadge status={row.approvalStatus} />,
    },
    {
      key: "ticketStatus",
      label: "Ticket status",
      render: (row) => <StatusBadge status={row.ticketStatus} />,
    },
    { key: "requestedAt", label: "Requested at" },
    {
      key: "decision",
      label: "Decision",
      render: (row) =>
        row.decidedBy ? (
          <div>
            <p className="font-medium text-slate-900">{row.decidedBy}</p>
            <p className="text-[11px] text-slate-500">{row.decidedAt}</p>
          </div>
        ) : (
          "—"
        ),
    },
    {
      key: "action",
      label: "Action",
      render: (row) => (
        <button
          type="button"
          onClick={() => navigate(`/supervisor/approvals/${row.id}`)}
          className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
        >
          {row.approvalStatus === "PENDING" ? "Review" : "View"}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      ),
    },
  ];

  return (
    <DashboardLayout
      role="supervisor"
      unreadCount={MOCK_APPROVALS.filter((a) => a.approvalStatus === "PENDING").length}
      breadcrumbs={[{ label: "Workspace" }, { label: "Approval Requests" }]}
    >
      <div className="mb-5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
          IT Support / Approval Queue
        </p>
        <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
          Approval Requests
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review requests in your support team. Ticket and approval statuses are
          shown separately.
        </p>
      </div>

      <section className="mb-5 space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <Input
            icon={Search}
            placeholder="Search by ticket number or title..."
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
              options={["Access Request", "Asset Request"]}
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

        <div className="flex items-center gap-1.5 pt-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setTab(t.key);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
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

      {filtered.length === 0 ? (
        <EmptyState
          title="No pending requests"
          description="There are no actionable requests for IT Support."
          action={
            <button
              type="button"
              onClick={() => {
                setTab("ALL");
                setSearch("");
                setCategoryFilter("");
              }}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              View All Requests
            </button>
          }
        />
      ) : (
        <DataTable
          columns={columns}
          data={paged}
          rowKey="id"
          footer={
            <Pagination
              page={page}
              pageSize={pageSize}
              total={filtered.length}
              itemLabel="requests"
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          }
        />
      )}
    </DashboardLayout>
  );
}
