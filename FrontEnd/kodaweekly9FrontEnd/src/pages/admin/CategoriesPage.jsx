
import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { DataTable } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { Modal } from "../../components/ui/Modal";
import { Toggle } from "../../components/ui/Toggle";
import adminApi from "../../api/adminApi";

const EMPTY_FORM = {
  name: "",
  description: "",
  supportTeam: "",
  requiresApproval: false,
  active: true,
};

export function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [teams, setTeams] = useState([]);

  const [search, setSearch] = useState("");
  const [teamFilter, setTeamFilter] = useState("");
  const [approvalFilter, setApprovalFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalElements, setTotalElements] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadTeams() {
      try {
        const response = await adminApi.searchSupportTeams({
          active: true,
          page: 0,
          size: 100,
        });

        if (!ignore) {
          setTeams(response.items ?? []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load support teams.");
        }
      }
    }

    loadTeams();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      try {
        setLoading(true);
        setError("");

        const response = await adminApi.searchCategories({
          keyword: search.trim(),
          supportTeamId: teamFilter,
          requiresApproval: approvalFilter === ""
            ? ""
            : approvalFilter === "YES",
          isActive: statusFilter === ""
            ? ""
            : statusFilter === "ACTIVE",
          page: page - 1,
          size: pageSize,
          sortBy: "name",
          direction: "ASC",
        });

        if (ignore) return;

        setCategories(response.items ?? []);
        setTotalElements(response.totalElements ?? 0);
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load categories.");
          setCategories([]);
          setTotalElements(0);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadCategories();

    return () => {
      ignore = true;
    };
  }, [
    search,
    teamFilter,
    approvalFilter,
    statusFilter,
    page,
    pageSize,
    reloadKey,
  ]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id);

    setForm({
      name: row.name,
      description: row.description || "",
      supportTeam: String(row.supportTeamId ?? ""),
      requiresApproval: Boolean(row.requiresApproval),
      active: Boolean(row.isActive),
    });

    setFormError("");
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.supportTeam) return;

    try {
      setSaving(true);
      setFormError("");

      const data = {
        supportTeamId: Number(form.supportTeam),
        name: form.name.trim(),
        description: form.description.trim(),
        requiresApproval: form.requiresApproval,
      };

      if (editingId) {
        await adminApi.updateCategory(editingId, {
          ...data,
          isActive: form.active,
        });
      } else {
        await adminApi.createCategory(data);
      }

      setModalOpen(false);
      setForm(EMPTY_FORM);
      setEditingId(null);
      setReloadKey((prev) => prev + 1);
    } catch (err) {
      setFormError(err.message || "Failed to save category.");
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setSearch("");
    setTeamFilter("");
    setApprovalFilter("");
    setStatusFilter("");
    setPage(1);
  };

  const columns = [
    {
      key: "name",
      label: "CATEGORY NAME",
      className: "font-semibold text-slate-900",
    },
    {
      key: "supportTeamName",
      label: "SUPPORT TEAM",
      render: (row) => row.supportTeamName || "-",
    },
    {
      key: "requiresApproval",
      label: "APPROVAL REQUIRED",
      render: (row) => (row.requiresApproval ? "Yes" : "No"),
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
          onClick={() => openEdit(row)}
          className="font-semibold text-[#2563EB] hover:underline"
        >
          Edit
        </button>
      ),
    },
  ];

  const teamOptions = teams.map((team) => ({
    value: String(team.id),
    label: team.name,
  }));

  return (
    <DashboardLayout
      role="admin"
      breadcrumbs={[
        { label: "Administration" },
        { label: "Categories" },
      ]}
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
            Categories
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure ticket routing and supervisor approval requirements.
          </p>
        </div>

        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Create Category
        </Button>
      </div>

      <section className="mb-5 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <Input
            label="Search"
            icon={Search}
            placeholder="Search categories"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            containerClassName="flex-1"
          />

          <Select
            label="Support team"
            placeholder="All teams"
            value={teamFilter}
            onChange={(e) => {
              setTeamFilter(e.target.value);
              setPage(1);
            }}
            options={teamOptions}
            containerClassName="lg:w-40"
          />

          <Select
            label="Approval required"
            placeholder="Any"
            value={approvalFilter}
            onChange={(e) => {
              setApprovalFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "YES", label: "Yes" },
              { value: "NO", label: "No" },
            ]}
            containerClassName="lg:w-36"
          />

          <Select
            label="Status"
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
            containerClassName="lg:w-36"
          />

          <Button variant="ghost" onClick={reset} className="lg:mb-0.5">
            Reset
          </Button>
        </div>
      </section>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <DataTable
        columns={columns}
        data={categories}
        rowKey="id"
        emptyMessage={
          loading ? "Loading categories..." : "No categories found."
        }
        footer={
          <Pagination
            page={page}
            pageSize={pageSize}
            total={totalElements}
            itemLabel="categories"
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        }
      />

      <Modal
        open={modalOpen}
        onClose={() => {
          if (!saving) setModalOpen(false);
        }}
        title={editingId ? "Edit Category" : "Create Category"}
        subtitle="Configure a ticket category and its support team."
        footer={
          <>
            <Button
              variant="secondary"
              disabled={saving}
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>

            <Button
              disabled={
                saving ||
                !form.name.trim() ||
                !form.supportTeam
              }
              onClick={handleSave}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save Changes"
                  : "Create Category"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {formError}
            </div>
          )}

          <Input
            id="catName"
            label="Category Name"
            required
            placeholder="Enter a category name"
            value={form.name}
            onChange={(e) =>
              setForm((p) => ({ ...p, name: e.target.value }))
            }
          />

          <Input
            id="catDesc"
            label="Description"
            placeholder="Optional description"
            value={form.description}
            onChange={(e) =>
              setForm((p) => ({ ...p, description: e.target.value }))
            }
          />

          <Select
            id="catTeam"
            label="Support Team"
            required
            placeholder="Select an active team"
            value={form.supportTeam}
            onChange={(e) =>
              setForm((p) => ({ ...p, supportTeam: e.target.value }))
            }
            options={teamOptions}
          />

          <Toggle
            label="Requires Approval"
            description="New tickets in this category must be approved by an authorized supervisor before work begins."
            checked={form.requiresApproval}
            onChange={(requiresApproval) =>
              setForm((p) => ({ ...p, requiresApproval }))
            }
          />

          {editingId && (
            <Toggle
              label="Active"
              description="Available for new ticket requests."
              checked={form.active}
              onChange={(active) =>
                setForm((p) => ({ ...p, active }))
              }
            />
          )}
        </div>
      </Modal>
    </DashboardLayout>
  );
}
