import { Users, Network, Layers, History, ArrowRight } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { StatCard } from "../../components/ui/StatCard";
import { DataTable } from "../../components/ui/DataTable";

const STATS = [
  { label: "Total Users", value: "04", icon: Users },
  { label: "Active Support Teams", value: "01", icon: Network },
  { label: "Active Categories", value: "03", icon: Layers },
  { label: "Recent Audit Events", value: "05", icon: History },
];

const SHORTCUTS = [
  {
    title: "Manage Users",
    subtitle: "Accounts and roles",
    icon: Users,
    path: "/admin/users",
  },
  {
    title: "Manage Teams",
    subtitle: "Team access and members",
    icon: Network,
    path: "/admin/teams",
  },
  {
    title: "Manage Categories",
    subtitle: "Routing and approvals",
    icon: Layers,
    path: "/admin/categories",
  },
];

const AUDIT_COLUMNS = [
  {
    key: "recordId",
    label: "RECORD ID",
    className: "font-semibold text-slate-900",
  },
  { key: "actor", label: "ACTOR" },
  { key: "action", label: "ACTION" },
  { key: "entityType", label: "ENTITY TYPE" },
  { key: "entityId", label: "ENTITY ID" },
  { key: "createdAt", label: "CREATED AT", sortable: true },
];

const AUDIT_ROWS = [
  {
    recordId: "AL-0045",
    actor: "Maya",
    action: "Report Export Requested",
    entityType: "REPORT",
    entityId: "TICKET",
    createdAt: "22 Dec 2026, 10:15 WIB",
  },
  {
    recordId: "AL-0044",
    actor: "Bayu",
    action: "Ticket Status Changed",
    entityType: "TICKET",
    entityId: "502",
    createdAt: "22 Dec 2026, 10:00 WIB",
  },
  {
    recordId: "AL-0043",
    actor: "Dimas",
    action: "Approval Rejected",
    entityType: "TICKET_APPROVAL",
    entityId: "2",
    createdAt: "22 Dec 2026, 09:20 WIB",
  },
  {
    recordId: "AL-0042",
    actor: "Dimas",
    action: "Ticket Assigned",
    entityType: "TICKET",
    entityId: "502",
    createdAt: "22 Dec 2026, 09:15 WIB",
  },
];

export default function AdminDashboard() {
  const currentUser = {
    name: "Maya",
    roleLabel: "Administrator",
    initial: "M",
  };

  return (
    <DashboardLayout
      role="admin"
      user={currentUser}
      activePath="/admin/dashboard"
      breadcrumbs={[{ label: "Administration" }, { label: "Dashboard" }]}
      onNavigate={(path) => console.log("Navigate to:", path)}
    >
      <div className="mb-6">
        <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
          Administrator Workspace
        </p>
        <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
          System Overview
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor daily activity and manage KodaDesk administration.
        </p>
      </div>

      <section className="mb-6 grid grid-cols-2 gap-2 md:gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat) => (
          <StatCard
            key={stat.label}
            icon={stat.icon}
            value={stat.value}
            label={stat.label}
          />
        ))}
      </section>

      <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-900">
          Administration shortcuts
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Manage common resources and access.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {SHORTCUTS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                onClick={() => console.log("Go to:", item.path)}
                className="group flex items-center justify-between rounded-lg bg-[#F4F6FA] p-3 text-left transition-colors hover:bg-[#EAEFF7]"
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5 text-blue-600" strokeWidth={1.8} />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500">{item.subtitle}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-blue-600 transition-transform group-hover:translate-x-0.5" />
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Recent audit activity
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              System events from the current authorized scope.
            </p>
          </div>
          <button
            type="button"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            View Audit Logs
          </button>
        </div>

        <DataTable
          columns={AUDIT_COLUMNS}
          data={AUDIT_ROWS}
          rowKey="recordId"
        />
      </section>
    </DashboardLayout>
  );
}