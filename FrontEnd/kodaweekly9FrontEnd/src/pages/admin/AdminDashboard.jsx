import { useNavigate } from "react-router-dom";
import { Users, Network, Layers, History, ArrowRight } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { StatCard } from "../../components/ui/StatCard";
import { DataTable } from "../../components/ui/DataTable";
import { useEffect, useState } from "react";
import adminApi from "../../api/adminApi";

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
    key: "id",
    label: "RECORD ID",
    className: "font-semibold text-slate-900",
  },
  { key: "actor", label: "ACTOR" },
  { key: "action", label: "ACTION" },
  { key: "entityType", label: "ENTITY TYPE" },
  { key: "entityId", label: "ENTITY ID" },
  {
    key: "createdAt",
    label: "CREATED AT",
    render: (row) =>
      row.createdAt ? new Date(row.createdAt).toLocaleString("id-ID") : "-",
  },
];

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [totalUsers, setTotalUsers] = useState(0);
  const [activeTeams, setActiveTeams] = useState(0);
  const [activeCategories, setActiveCategories] = useState(0);
  const [recentAuditEvent, setTotalAuditEvent] = useState(0);

  const [auditData, setAuditData] = useState(null);
  const [auditPage, setAuditPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [auditLoading, setAuditLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function fetchDashboard() {
      try {
        setLoading(true);
        setError("");

        const [users, teams, categories, recentAudit] = await Promise.all([
          adminApi.getUsers(),
          adminApi.getSupportTeams(),
          adminApi.getCategories(),
          adminApi.getRecentAuditEvent(),
        ]);

        if (ignore) return;

        setTotalUsers(users.totalElements ?? 0);
        setActiveTeams(teams.filter((team) => team.isActive).length);
        setActiveCategories(
          categories.filter((category) => category.isActive === true).length,
        );
        setTotalAuditEvent(recentAudit.totalElements ?? 0);
      } catch (error) {
        if (!ignore) {
          setError(error.message || "Failed to load dashboard data");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }

    }
    fetchDashboard();
    return () => {
      ignore = true
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    async function fetchAuditLogs() {
      try {
        setAuditLoading(true);

        const response = await adminApi.getAuditLogs({
          page: auditPage,
          size: 4,
        });

        if (!ignore) {
          setAuditData(response);
        }
      } catch (error) {
        if (!ignore) {
          setError(error.message || "Gagal to load audit logs");
        }
      } finally {
        if (!ignore) {
          setAuditLoading(false);
        }
      }
    }

    fetchAuditLogs();
    return () => {
      ignore = true;
    };
  }, [auditPage]);

  const STATS = [
    { label: "Total Users", value: loading ? "..." : totalUsers, icon: Users },
    {
      label: "Active Support Teams",
      value: loading ? "..." : activeTeams,
      icon: Network,
    },
    {
      label: "Active Categories",
      value: loading ? "..." : activeCategories,
      icon: Layers,
    },
    {
      label: "Recent Audit Events",
      value: loading ? "..." : (recentAuditEvent),
      icon: History,
    },
  ];

  const auditLogs = (auditData?.items ?? []).map((log) => ({
    ...log,
    actor: log.actorName ?? "Unknown"
  }));

  return (
    <DashboardLayout
      role="admin"
      breadcrumbs={[{ label: "Administration" }, { label: "Dashboard" }]}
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

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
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
                onClick={() => navigate(item.path)}
                className="group flex items-center justify-between rounded-lg bg-[#F4F6FA] p-3.5 text-left transition-colors hover:bg-[#EAEFF7]"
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
        <div className="mb-4 flex items-end justify-between gap-3">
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
            onClick={() => navigate("/admin/audit-logs")}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            View Audit Logs
          </button>
        </div>

        <DataTable
          columns={AUDIT_COLUMNS}
          data={auditLogs}
          rowKey="id"
          emptyMessage={
            auditLoading ? "Loading audit logs..." : "No Empty"
          }
          footer={
            <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 lg:px-6">
              <p className="text-xs text-slate-500">
                Page {(auditData?.page ?? 0) + 1} of{" "}
                {auditData?.totalPages ?? 0}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!auditData?.hasPrevious || auditLoading}
                  onClick={() => setAuditPage((page) => page -1)}
                  className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={!auditData?.hasNext || auditLoading}
                  onClick={() => setAuditPage((page) => page + 1)}
                  className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 disabled:cursor-not-allowed disable:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          }
        />
      </section>
    </DashboardLayout>
  );
}
