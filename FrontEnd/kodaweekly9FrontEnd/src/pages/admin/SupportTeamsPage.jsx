import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { DataTable } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { Modal } from "../../components/ui/Modal";
import adminApi from "../../api/adminApi";

export function SupportTeamsPage() {
  const navigate = useNavigate();

  const [teams, setTeams] = useState([]);
  const [totalTeams, setTotalTeams] = useState(0);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: ""
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function fetchTeams() {
      try {
        setLoading(true);
        setError("");

        const response = await adminApi.searchSupportTeams({
          keyword: search.trim(),
          active: statusFilter === "" ? undefined : statusFilter === "ACTIVE",
          page: page - 1,
          size: pageSize,
        });

        if (ignore) return;

        setTeams(response.items ?? []);
        setTotalTeams(response.totalElements ?? 0);
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load support teams.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchTeams();

    return () => {
      ignore = true;
    };
  }, [search, statusFilter, page, pageSize, reloadKey]);

  const handleCreate = async (e) => {
    e?.preventDefault();

    if (!form.name.trim() || creating) return;

    try {
      setCreating(true);
      setError("");

      await adminApi.createSupportTeam({
        name: form.name.trim(),
        description: form.description.trim(),
      });

      setForm({
        name: "",
        description: ""
      });

      setCreateOpen(false);
      setPage(1);
      setReloadKey((prev) => prev + 1);
    } catch (err) {
      setError(err.message || "Failed to create support team.");
    } finally {
      setCreating(false);
    }
  };

  const columns = [
    {
      key: "name",
      label: "TEAM NAME",
      render: (row) => (
        <button
          type="button"
          onClick={() => navigate(`/admin/teams/${row.id}`)}
          className="font-semibold text-[#2563EB] hover:underline"
        >
          {row.name}
        </button>
      ),
    },
    {
      key: "description",
      label: "DESCRIPTION",
      render: (row) => row.description || "—",
    },
    {
      key: "memberCount",
      label: "MEMBERS",
      render: (row) => row.memberCount ?? 0,
    },
    {
      key: "status",
      label: "STATUS",
      render: (row) => (
        <StatusBadge status={row.isActive ? "ACTIVE" : "INACTIVE"} />
      ),
    },
    {
      key: "action",
      label: "ACTION",
      render: (row) => (
        <button
          type="button"
          onClick={() => navigate(`/admin/teams/${row.id}`)}
          className="font-semibold text-[#2563EB] hover:underline"
        >
          View Members
        </button>
      ),
    },
  ];

  return (
    <DashboardLayout
      role="admin"
      breadcrumbs={[{ label: "Administration" }, { label: "Support Teams" }]}
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
            Support Teams
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage routing destinations and team membership.
          </p>
        </div>

        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Create Team
        </Button>
      </div>

      <section className="mb-5 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <Input
            label="Search"
            icon={Search}
            placeholder="Search support teams"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            containerClassName="flex-1"
          />

          <Select
            label="Team status"
            placeholder="All statuses"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "ACTIVE", label: "Active" },
              { value: "INACTIVE", label: "Inactive" },
            ]}
            containerClassName="md:w-44"
          />

          <Button
            variant="ghost"
            onClick={() => {
              setSearch("");
              setStatusFilter("");
              setPage(1);
            }}
            className="md:mb-0.5"
          >
            Reset
          </Button>
        </div>
      </section>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <DataTable
        columns={columns}
        data={teams}
        rowKey="id"
        emptyMessage={
          loading ? "Loading support teams..." : "No support teams found."
        }
        footer={
          <Pagination
            page={page}
            pageSize={pageSize}
            total={totalTeams}
            itemLabel={totalTeams === 1 ? "team" : "teams"}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        }
      />

      <Modal
        open={createOpen}
        onClose={() => !creating && setCreateOpen(false)}
        title="Create Support Team"
        subtitle="Configure the team that receives routed tickets."
        footer={
          <>
            <Button
              variant="secondary"
              disabled={creating}
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button
              disabled={!form.name.trim() || creating}
              onClick={handleCreate}
            >
              {creating ? "Creating..." : "Create Team"}
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            id="teamName"
            label="Team Name"
            required
            placeholder="Enter team name"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />

          <Input
            id="teamDesc"
            label="Description"
            placeholder="Optional description"
            value={form.description}
            onChange={(e) =>
              setForm((p) => ({ ...p, description: e.target.value }))
            }
          />
        </form>
      </Modal>
    </DashboardLayout>
  );
}
