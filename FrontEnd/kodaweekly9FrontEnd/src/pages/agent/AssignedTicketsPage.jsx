import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Input } from "../../components/ui/Input";
import { DataTable } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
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
];

export function AssignedTicketsPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("ALL");
  const [search, setSearch] = useState("");

  const assigned = useMemo(() => {
    return MOCK_TICKETS.filter((t) => {
      if (t.assignee !== "Bayu") return false;
      if (tab !== "ALL" && t.status !== tab) return false;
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
  }, [tab, search]);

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
          View
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      ),
    },
  ];

  return (
    <DashboardLayout
      role="agent"
      breadcrumbs={[{ label: "Workspace" }, { label: "Assigned Tickets" }]}
    >
      <div className="mb-5">
        <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
          My Assigned Tickets
        </h1>
        <p className="mt-1 text-sm text-slate-500">Tickets assigned to you.</p>
      </div>

      <section className="mb-5 space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <Input
          icon={Search}
          placeholder="Search by ticket number or title"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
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
      </section>

      {assigned.length === 0 ? (
        <EmptyState
          title="No assigned tickets"
          description="No tickets match the selected status or search filter."
        />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {assigned.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => navigate(`/agent/tickets/${t.id}`)}
                className="w-full rounded-xl border border-slate-200 bg-white p-4 text-left"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#2563EB]">{t.id}</span>
                  <span className="text-slate-500">{t.category}</span>
                </div>
                <p className="mt-1 text-[15px] font-bold text-slate-900">
                  {t.title}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <StatusBadge status={t.status} />
                  <StatusBadge status={t.approvalStatus} />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {t.priority.charAt(0) + t.priority.slice(1).toLowerCase()} priority · {t.assignee}
                </p>
              </button>
            ))}
          </div>

          <div className="hidden md:block">
            <DataTable
              columns={columns}
              data={assigned}
              rowKey="id"
              footer={
                <Pagination
                  page={1}
                  pageSize={10}
                  total={assigned.length}
                  itemLabel="tickets"
                />
              }
            />
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
