
import { useEffect, useState } from "react";
import { Download, ShieldCheck } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Button } from "../../components/ui/Button";
import { Select } from "../../components/ui/Select";
import { Input } from "../../components/ui/Input";
import { DataTable } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { AlertBanner } from "../../components/ui/AlertBanner";
import adminApi from "../../api/adminApi";

export function ReportsPage({ role = "admin" }) {
  const [tab, setTab] = useState("ticket");
  const [exportState, setExportState] = useState("idle");

  const [ticketFilters, setTicketFilters] = useState({
    status: "",
    type: "",
    priority: "",
    category: "",
    team: "IT Support",
    assignee: "",
    fromDate: "",
    toDate: "",
  });

  const [approvalFilters, setApprovalFilters] = useState({
    status: "",
    category: "",
    team: "IT Support",
    fromDate: "",
    toDate: "",
  });

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [rows, setRows] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [exportError, setExportError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchReport = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const result =
          tab === "ticket"
            ? await adminApi.getTicketReport({
                page: page - 1,
                size: pageSize,
              })
            : await adminApi.getApprovalReport({
                page: page - 1,
                size: pageSize,
              });

        if (!active) return;

        setRows(result.items ?? []);
        setTotalElements(result.totalElements ?? 0);
      } catch (error) {
        if (!active) return;

        setRows([]);
        setTotalElements(0);
        setErrorMessage(
          error.message || "Failed to load report data."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchReport();

    return () => {
      active = false;
    };
  }, [tab, page, pageSize]);

  const formatDateTime = (value) => {
    if (!value) return "—";

    return new Date(value).toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const ticketColumns = [
    {
      key: "ticketNumber",
      label: "TICKET",
      render: (row) => (
        <span className="font-semibold text-[#2563EB]">
          {row.ticketNumber}
        </span>
      ),
    },
    {
      key: "title",
      label: "TITLE",
      className: "font-medium text-slate-800",
    },
    { key: "category", label: "CATEGORY" },
    {
      key: "priority",
      label: "PRIORITY",
      render: (row) => <StatusBadge status={row.priority} />,
    },
    {
      key: "status",
      label: "TICKET STATUS",
      render: (row) => <StatusBadge status={row.status} />,
    },
    { key: "team", label: "TEAM" },
    {
      key: "assignee",
      label: "ASSIGNEE",
      render: (row) => row.assignee || "Unassigned",
    },
    {
      key: "createdAt",
      label: "CREATED",
      render: (row) => formatDateTime(row.createdAt),
    },
    {
      key: "resolvedAt",
      label: "RESOLVED",
      render: (row) => formatDateTime(row.resolvedAt),
    },
    {
      key: "closedAt",
      label: "CLOSED",
      render: (row) => formatDateTime(row.closedAt),
    },
  ];

  const approvalColumns = [
    {
      key: "ticketNumber",
      label: "TICKET",
      render: (row) => (
        <span className="font-semibold text-[#2563EB]">
          {row.ticketNumber}
        </span>
      ),
    },
    { key: "requester", label: "REQUESTER" },
    {
      key: "approvalStatus",
      label: "APPROVAL STATUS",
      render: (row) => (
        <StatusBadge status={row.approvalStatus} />
      ),
    },
    {
      key: "requestedAt",
      label: "REQUESTED",
      render: (row) => formatDateTime(row.requestedAt),
    },
    {
      key: "decidedBy",
      label: "DECIDED BY",
      render: (row) => row.decidedBy || "—",
    },
    {
      key: "decidedAt",
      label: "DECIDED AT",
      render: (row) => formatDateTime(row.decidedAt),
    },
    {
      key: "rejectionReason",
      label: "REJECTION REASON",
      className: "max-w-[260px] truncate text-slate-600",
      render: (row) => row.rejectionReason || "—",
    },
  ];

  const handleExport = async () => {
    setExportState("exporting");
    setExportError("");

    try {
      const response =
        tab === "ticket"
          ? await adminApi.exportTicketReport()
          : await adminApi.exportApprovalReport();

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "CSV export failed.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download =
        tab === "ticket"
          ? "ticket-report.csv"
          : "approval-report.csv";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);

      setExportState("ready");
    } catch (error) {
      setExportError(
        error.message || "Unable to export CSV."
      );
      setExportState("failed");
    }
  };

  const resetFilters = () => {
    setPage(1);

    if (tab === "ticket") {
      setTicketFilters({
        status: "",
        type: "",
        priority: "",
        category: "",
        team: "IT Support",
        assignee: "",
        fromDate: "",
        toDate: "",
      });
    } else {
      setApprovalFilters({
        status: "",
        category: "",
        team: "IT Support",
        fromDate: "",
        toDate: "",
      });
    }
  };

  return (
    <DashboardLayout
      role={role}
      breadcrumbs={[
        { label: "Workspace" },
        {
          label:
            tab === "ticket"
              ? "Reports / Ticket Report"
              : "Reports / Approval Report",
        },
      ]}
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
            Reporting Workspace
          </p>

          <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
            Reports
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Review and export ticket and approval records.
          </p>
        </div>

        <Button
          onClick={handleExport}
          disabled={exportState === "exporting"}
        >
          <Download className="h-4 w-4" />
          {exportState === "exporting"
            ? "Exporting..."
            : "Export CSV"}
        </Button>
      </div>

      <div className="mb-5 flex items-center gap-6 border-b border-slate-200">
        <button
          type="button"
          onClick={() => {
            setTab("ticket");
            setPage(1);
            setExportState("idle");
          }}
          className={`border-b-2 pb-2.5 text-[13px] font-semibold transition-colors ${
            tab === "ticket"
              ? "border-[#2563EB] text-[#2563EB]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Ticket Report
        </button>

        <button
          type="button"
          onClick={() => {
            setTab("approval");
            setPage(1);
            setExportState("idle");
          }}
          className={`border-b-2 pb-2.5 text-[13px] font-semibold transition-colors ${
            tab === "approval"
              ? "border-[#2563EB] text-[#2563EB]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Approval Report
        </button>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-100 bg-[#F4F7FF] px-4 py-3 text-xs">
        <div className="flex items-center gap-2 text-slate-700">
          <ShieldCheck className="h-4 w-4 text-[#2563EB]" />
          <span className="font-semibold text-[#2563EB]">
            Report scope
          </span>
          <span>All report records</span>
        </div>

        <span className="text-slate-500">WIB (UTC+7)</span>
      </div>

      {exportState === "exporting" && (
        <AlertBanner
          tone="info"
          title="Preparing CSV export"
          className="mb-4"
        >
          Please wait while the CSV file is generated.
        </AlertBanner>
      )}

      {exportState === "ready" && (
        <AlertBanner
          tone="success"
          title="CSV downloaded"
          className="mb-4"
        >
          {tab === "ticket"
            ? "Ticket report CSV has been downloaded."
            : "Approval report CSV has been downloaded."}
        </AlertBanner>
      )}

      {exportState === "failed" && (
        <AlertBanner
          tone="danger"
          title="Export failed"
          className="mb-4"
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={handleExport}
            >
              <Download className="h-3.5 w-3.5" />
              Retry export
            </Button>
          }
        >
          {exportError}
        </AlertBanner>
      )}

      <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-[15px] font-bold text-slate-900">
          Filters
        </h2>

        {tab === "ticket" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <Select
                label="Ticket status"
                placeholder="All statuses"
                value={ticketFilters.status}
                onChange={(e) =>
                  setTicketFilters((p) => ({
                    ...p,
                    status: e.target.value,
                  }))
                }
                options={[
                  { value: "OPEN", label: "Open" },
                  { value: "IN_PROGRESS", label: "In Progress" },
                  { value: "ON_HOLD", label: "On Hold" },
                  { value: "RESOLVED", label: "Resolved" },
                  { value: "CLOSED", label: "Closed" },
                  { value: "CANCELLED", label: "Cancelled" },
                ]}
              />

              <Select
                label="Ticket type"
                placeholder="All types"
                value={ticketFilters.type}
                onChange={(e) =>
                  setTicketFilters((p) => ({
                    ...p,
                    type: e.target.value,
                  }))
                }
                options={["Incident", "Service Request"]}
              />

              <Select
                label="Priority"
                placeholder="All priorities"
                value={ticketFilters.priority}
                onChange={(e) =>
                  setTicketFilters((p) => ({
                    ...p,
                    priority: e.target.value,
                  }))
                }
                options={[
                  { value: "LOW", label: "Low" },
                  { value: "MEDIUM", label: "Medium" },
                  { value: "HIGH", label: "High" },
                  { value: "URGENT", label: "Urgent" },
                ]}
              />

              <Select
                label="Category"
                placeholder="All categories"
                value={ticketFilters.category}
                onChange={(e) =>
                  setTicketFilters((p) => ({
                    ...p,
                    category: e.target.value,
                  }))
                }
                options={[
                  "Hardware Repair",
                  "Access Request",
                  "Asset Request",
                ]}
              />

              <Select
                label="Support team"
                value={ticketFilters.team}
                onChange={(e) =>
                  setTicketFilters((p) => ({
                    ...p,
                    team: e.target.value,
                  }))
                }
                options={["IT Support"]}
              />

              <Select
                label="Assignee"
                placeholder="All assignees"
                value={ticketFilters.assignee}
                onChange={(e) =>
                  setTicketFilters((p) => ({
                    ...p,
                    assignee: e.target.value,
                  }))
                }
                options={["Bayu", "Dimas"]}
              />
            </div>

            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="grid w-full max-w-md grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  type="date"
                  label="Created Date · From"
                  value={ticketFilters.fromDate}
                  onChange={(e) =>
                    setTicketFilters((p) => ({
                      ...p,
                      fromDate: e.target.value,
                    }))
                  }
                />

                <Input
                  type="date"
                  label="Created Date · To"
                  value={ticketFilters.toDate}
                  onChange={(e) =>
                    setTicketFilters((p) => ({
                      ...p,
                      toDate: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="flex items-center gap-3">
                <Button variant="ghost" onClick={resetFilters}>
                  Reset
                </Button>

                <Button
                  variant="secondary"
                  onClick={() => setPage(1)}
                >
                  Apply Filters
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Select
                label="Approval status"
                placeholder="All statuses"
                value={approvalFilters.status}
                onChange={(e) =>
                  setApprovalFilters((p) => ({
                    ...p,
                    status: e.target.value,
                  }))
                }
                options={[
                  { value: "PENDING", label: "Awaiting Approval" },
                  { value: "APPROVED", label: "Approved" },
                  { value: "REJECTED", label: "Rejected" },
                ]}
              />

              <Select
                label="Category"
                placeholder="All categories"
                value={approvalFilters.category}
                onChange={(e) =>
                  setApprovalFilters((p) => ({
                    ...p,
                    category: e.target.value,
                  }))
                }
                options={[
                  "Access Request",
                  "Asset Request",
                ]}
              />

              <Select
                label="Support team"
                value={approvalFilters.team}
                onChange={(e) =>
                  setApprovalFilters((p) => ({
                    ...p,
                    team: e.target.value,
                  }))
                }
                options={["IT Support"]}
              />
            </div>

            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="grid w-full max-w-md grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  type="date"
                  label="Requested Date · From"
                  value={approvalFilters.fromDate}
                  onChange={(e) =>
                    setApprovalFilters((p) => ({
                      ...p,
                      fromDate: e.target.value,
                    }))
                  }
                />

                <Input
                  type="date"
                  label="Requested Date · To"
                  value={approvalFilters.toDate}
                  onChange={(e) =>
                    setApprovalFilters((p) => ({
                      ...p,
                      toDate: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="flex items-center gap-3">
                <Button variant="ghost" onClick={resetFilters}>
                  Reset
                </Button>

                <Button
                  variant="secondary"
                  onClick={() => setPage(1)}
                >
                  Apply Filters
                </Button>
              </div>
            </div>
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Report preview
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              Preview displays report records. Filters are not applied yet.
            </p>
          </div>

          <p className="text-xs font-medium text-slate-600">
            {totalElements}{" "}
            {totalElements === 1 ? "record" : "records"}
          </p>
        </div>

        {errorMessage && (
          <AlertBanner
            tone="danger"
            title="Failed to load report"
            className="mb-4"
          >
            {errorMessage}
          </AlertBanner>
        )}

        <DataTable
          columns={
            tab === "ticket"
              ? ticketColumns
              : approvalColumns
          }
          data={rows}
          rowKey="ticketNumber"
          emptyMessage={
            loading
              ? "Loading report data..."
              : "No report records found."
          }
          footer={
            <Pagination
              page={page}
              pageSize={pageSize}
              total={totalElements}
              itemLabel="records"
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
