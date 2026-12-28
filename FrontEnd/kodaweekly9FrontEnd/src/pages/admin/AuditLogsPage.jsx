
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Button } from "../../components/ui/Button";
import { DataTable } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import adminApi from "../../api/adminApi";

const ACTION_OPTIONS = [
  "LOGIN_SUCCESS",
  "LOGIN_FAILED",
  "USER_ROLE_CHANGED",
  "USER_ACTIVATED",
  "USER_DEACTIVATED",
  "SUPPORT_TEAM_CHANGED",
  "CATEGORY_CREATED",
  "CATEGORY_UPDATED",
  "TICKET_ASSIGNED",
  "TICKET_REASSIGNED",
  "TICKET_STATUS_CHANGED",
  "APPROVAL_APPROVED",
  "APPROVAL_REJECTED",
  "REPORT_EXPORT_REQUESTED",
];

const ENTITY_OPTIONS = [
  "USER",
  "SUPPORT_TEAM",
  "CATEGORY",
  "TICKET",
  "TICKET_APPROVAL",
  "REPORT",
];

const formatLabel = (value) =>
  value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const formatDate = (value) => {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
};

const COLUMNS = [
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

export function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [users, setUsers] = useState([]);

  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [entityFilter, setEntityFilter] = useState("");
  const [actorFilter, setActorFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalElements, setTotalElements] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await adminApi.getUsers({
          page: 0,
          size: 100,
        });

        setUsers(response.items ?? []);
      } catch (error) {
        console.error("Failed to load users:", error);
      }
    };

    loadUsers();
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadAuditLogs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await adminApi.searchAuditLogs({
          keyword: search.trim(),
          action: actionFilter,
          entityType: entityFilter,
          actorId: actorFilter,
          startDate,
          endDate,
          page: page - 1,
          size: pageSize,
        });

        if (cancelled) return;

        setLogs(response.items ?? []);
        setTotalElements(response.totalElements ?? 0);
      } catch (error) {
        if (cancelled) return;

        console.error("Failed to load audit logs:", error);
        setError("Failed to load audit logs. Please try again.");
        setLogs([]);
        setTotalElements(0);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadAuditLogs();

    return () => {
      cancelled = true;
    };
  }, [
    search,
    actionFilter,
    entityFilter,
    actorFilter,
    startDate,
    endDate,
    page,
    pageSize,
  ]);

  const tableData = useMemo(() => {
    return logs.map((log) => ({
      recordId: log.id,
      actor: log.actorName || "System",
      action: formatLabel(log.action),
      entityType: formatLabel(log.entityType),
      entityId: log.entityId || "-",
      createdAt: formatDate(log.createdAt),
    }));
  }, [logs]);

  const actorOptions = useMemo(
    () =>
      users.map((user) => ({
        value: String(user.id),
        label: user.fullName,
      })),
    [users]
  );

  const actionOptions = ACTION_OPTIONS.map((action) => ({
    value: action,
    label: formatLabel(action),
  }));

  const entityOptions = ENTITY_OPTIONS.map((entity) => ({
    value: entity,
    label: formatLabel(entity),
  }));

  const reset = () => {
    setSearch("");
    setActionFilter("");
    setEntityFilter("");
    setActorFilter("");
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  return (
    <DashboardLayout
      role="admin"
      breadcrumbs={[
        { label: "Administration" },
        { label: "Audit Logs" },
      ]}
    >
      <div className="mb-5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
          System Activity
        </p>

        <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
          Audit Logs
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Review read-only system events in chronological order.
        </p>
      </div>

      <section className="mb-6 rounded-xl border border-slate-200 bg-white p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Input
            label="Search"
            icon={Search}
            placeholder="Search actor or entity ID"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            containerClassName="xl:col-span-2"
          />

          <Select
            label="Action"
            placeholder="All actions"
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
            options={actionOptions}
          />

          <Select
            label="Entity type"
            placeholder="All entities"
            value={entityFilter}
            onChange={(e) => {
              setEntityFilter(e.target.value);
              setPage(1);
            }}
            options={entityOptions}
          />

          <Select
            label="Actor"
            placeholder="All actors"
            value={actorFilter}
            onChange={(e) => {
              setActorFilter(e.target.value);
              setPage(1);
            }}
            options={actorOptions}
          />

          <Input
            label="Start date"
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPage(1);
            }}
          />

          <Input
            label="End date"
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPage(1);
            }}
          />

          <div className="flex items-end">
            <Button
              variant="ghost"
              onClick={reset}
              className="w-full"
            >
              Reset
            </Button>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3">
          <h2 className="text-base font-bold text-slate-900">
            System events
          </h2>

          <p className="mt-0.5 text-xs text-slate-500">
            Latest first · Timestamps shown in WIB (UTC+7).
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <DataTable
          columns={COLUMNS}
          data={tableData}
          rowKey="recordId"
          emptyMessage={
            loading
              ? "Loading audit logs..."
              : "No audit events match the selected filters."
          }
          footer={
            <Pagination
              page={page}
              pageSize={pageSize}
              total={totalElements}
              itemLabel="events"
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          }
        />
      </section>
    </DashboardLayout>
  );
}
