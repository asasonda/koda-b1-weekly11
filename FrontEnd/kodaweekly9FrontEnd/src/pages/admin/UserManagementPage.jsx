import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Button } from "../../components/ui/Button";
import { DataTable } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import { StatusBadge } from "../../components/ui/StatusBadge";
import adminApi from "../../api/adminApi";

export function UserManagementPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function fetchUsers() {
      try {
        setLoading(true);
        setError("");

        const response = await adminApi.getUsers({
          keyword: search.trim(),
          role: roleFilter || undefined,
          active:
            statusFilter === ""
              ? undefined
              : statusFilter === "ACTIVE",
          page: page - 1,
          size: pageSize,
        });

        if (ignore) return;

        setUsers(
          response.items.map((user) => ({
            ...user,
            name: user.fullName,
            username: user.userName,
            employeeNo: user.employeeNumber,
            initial: user.fullName
              ? user.fullName.charAt(0).toUpperCase()
              : "?",
            status: user.isActive ? "ACTIVE" : "INACTIVE",
          })),
        );

        setTotalUsers(response.totalElements ?? 0);
      } catch (error) {
        if (!ignore) {
          setError(error.message || "Failed to load users");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchUsers();

    return () => {
      ignore = true;
    };
  }, [search, roleFilter, statusFilter, page, pageSize]);

  const columns = [
    {
      key: "name",
      label: "NAME",
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEF2FF] text-xs font-semibold text-[#2563EB]">
            {row.initial}
          </span>
          <span className="font-semibold text-slate-900">
            {row.name}
          </span>
        </div>
      ),
    },
    { key: "username", label: "USERNAME" },
    { key: "employeeNo", label: "EMPLOYEE NO." },
    { key: "email", label: "EMAIL" },
    {
      key: "roles",
      label: "ROLES",
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          {(row.roles ?? []).map((role) => (
            <StatusBadge key={role} status={role} />
          ))}
        </div>
      ),
    },
    {
      key: "status",
      label: "STATUS",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "action",
      label: "ACTION",
      render: (row) => (
        <button
          type="button"
          onClick={() => navigate(`/admin/users/${row.id}`)}
          className="font-semibold text-[#2563EB] hover:underline"
        >
          View detail
        </button>
      ),
    },
  ];

  const reset = () => {
    setSearch("");
    setRoleFilter("");
    setStatusFilter("");
    setPage(1);
  };

  return (
    <DashboardLayout
      role="admin"
      breadcrumbs={[
        { label: "Administration" },
        { label: "User Management" },
      ]}
    >
      <div className="mb-6">
        <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
          User Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage employee accounts and role access.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <section className="mb-5 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <Input
            label="Search"
            icon={Search}
            placeholder="Search name, username, or email"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            containerClassName="flex-1"
          />

          <Select
            label="Role"
            placeholder="All roles"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "REQUESTER", label: "Requester" },
              { value: "AGENT", label: "Agent" },
              { value: "SUPERVISOR", label: "Supervisor" },
              { value: "ADMIN", label: "Admin" },
            ]}
            containerClassName="md:w-44"
          />

          <Select
            label="Account status"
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
            onClick={reset}
            className="md:mb-0.5"
          >
            Reset
          </Button>
        </div>
      </section>

      <DataTable
        columns={columns}
        data={users}
        rowKey="id"
        emptyMessage={
          loading
            ? "Loading users..."
            : "No users match the selected filters."
        }
        footer={
          <Pagination
            page={page}
            pageSize={pageSize}
            total={totalUsers}
            itemLabel="users"
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        }
      />
    </DashboardLayout>
  );
}
