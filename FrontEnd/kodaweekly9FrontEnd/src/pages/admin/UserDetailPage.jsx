
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Button } from "../../components/ui/Button";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { Modal } from "../../components/ui/Modal";
import { AlertBanner } from "../../components/ui/AlertBanner";
import adminApi from "../../api/adminApi";

const ALL_ROLES = [
  { key: "REQUESTER", label: "Requester" },
  { key: "AGENT", label: "Agent" },
  { key: "SUPERVISOR", label: "Supervisor" },
  { key: "ADMIN", label: "Admin" },
];

export function UserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingRoles, setSavingRoles] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [confirmRoleOpen, setConfirmRoleOpen] = useState(false);
  const [confirmStatusOpen, setConfirmStatusOpen] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function fetchUser() {
      try {
        setLoading(true);
        setError("");

        const response = await adminApi.getUserById(id);

        if (ignore) return;

        setUser(response);
        setSelectedRoles(response.roles ?? []);
      } catch (error) {
        if (!ignore) {
          setError(error.message || "Failed to load user detail");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchUser();

    return () => {
      ignore = true;
    };
  }, [id]);

  const hasRoleChanges =
    user &&
    JSON.stringify([...selectedRoles].sort()) !==
      JSON.stringify([...(user.roles ?? [])].sort());

  const toggleRole = (roleKey) => {
    setSelectedRoles((prev) =>
      prev.includes(roleKey)
        ? prev.filter((role) => role !== roleKey)
        : [...prev, roleKey]
    );
  };

  const handleSaveRoles = async () => {
    try {
      setSavingRoles(true);
      setError("");
      setNotice("");

      const response = await adminApi.replaceUserRoles(id, selectedRoles);

      setUser(response);
      setSelectedRoles(response.roles ?? []);
      setConfirmRoleOpen(false);
      setNotice("User roles updated successfully.");
    } catch (error) {
      setError(error.message || "Failed to update user roles");
    } finally {
      setSavingRoles(false);
    }
  };

  const handleToggleStatus = async () => {
    try {
      setSavingStatus(true);
      setError("");
      setNotice("");

      const nextActive = !user.isActive;

      const response = await adminApi.changeUserActive(id, nextActive);

      setUser(response);
      setConfirmStatusOpen(false);
      setNotice(
        nextActive
          ? "User account activated successfully."
          : "User account deactivated successfully."
      );
    } catch (error) {
      setError(error.message || "Failed to update user status");
    } finally {
      setSavingStatus(false);
    }
  };

  const formatRoleList = (roles) =>
    roles
      .map((role) => ALL_ROLES.find((item) => item.key === role)?.label || role)
      .join(", ");

  if (loading) {
    return (
      <DashboardLayout
        role="admin"
        breadcrumbs={[
          { label: "Administration" },
          { label: "User Management" },
        ]}
      >
        <p className="text-sm text-slate-500">Loading user detail...</p>
      </DashboardLayout>
    );
  }

  if (!user) {
    return (
      <DashboardLayout
        role="admin"
        breadcrumbs={[
          { label: "Administration" },
          { label: "User Management" },
        ]}
      >
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error || "User not found."}
        </div>

        <Button variant="secondary" onClick={() => navigate("/admin/users")}>
          Back to User Management
        </Button>
      </DashboardLayout>
    );
  }

  const status = user.isActive ? "ACTIVE" : "INACTIVE";

  return (
    <DashboardLayout
      role="admin"
      breadcrumbs={[
        { label: "Administration" },
        { label: `User Management / ${user.fullName}` },
      ]}
    >
      <button
        type="button"
        onClick={() => navigate("/admin/users")}
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to User Management
      </button>

      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
            {user.fullName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Employee account · {user.employeeNumber}
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={() => setConfirmStatusOpen(true)}
        >
          {user.isActive ? "Deactivate" : "Activate"}
        </Button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {notice && (
        <AlertBanner tone="success" className="mb-5">
          {notice}
        </AlertBanner>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,380px)_1fr]">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EEF2FF] text-xs font-bold text-[#2563EB]">
                {user.fullName?.charAt(0).toUpperCase() ?? "?"}
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {user.fullName}
                </h2>
                <p className="text-xs text-slate-500">Employee record</p>
              </div>
            </div>

            <StatusBadge status={status} />
          </div>

          <dl className="divide-y divide-slate-100 text-[13px]">
            {[
              ["Full name", user.fullName],
              ["Username", user.userName],
              ["Employee number", user.employeeNumber],
              ["Email", user.email],
              ["Phone", user.phone || "-"],
              [
                "Created at",
                user.createdAt
                  ? new Date(user.createdAt).toLocaleString("id-ID")
                  : "-",
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-4 py-3"
              >
                <dt className="text-slate-500">{label}</dt>
                <dd className="text-right font-semibold text-slate-900">
                  {value || "-"}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900">
            Assigned roles
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            A user can hold multiple roles. Changes affect account access.
          </p>

          <div className="mt-4 space-y-2.5">
            {ALL_ROLES.map((role) => {
              const checked = selectedRoles.includes(role.key);

              return (
                <label
                  key={role.key}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-[13px] font-medium transition-colors ${
                    checked
                      ? "border-[#CBD5E1] bg-[#EEF2FF] text-slate-900"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleRole(role.key)}
                    className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]/30"
                  />
                  <span>{role.label}</span>
                </label>
              );
            })}
          </div>

          <div className="mt-5 flex items-center justify-end gap-2.5">
            <Button
              variant="secondary"
              onClick={() => setSelectedRoles(user.roles ?? [])}
              disabled={!hasRoleChanges || savingRoles}
            >
              Cancel
            </Button>

            <Button
              disabled={
                !hasRoleChanges ||
                selectedRoles.length === 0 ||
                savingRoles
              }
              onClick={() => setConfirmRoleOpen(true)}
            >
              {savingRoles ? "Saving..." : "Save Roles"}
            </Button>
          </div>
        </section>
      </div>

      <Modal
        open={confirmRoleOpen}
        onClose={() => !savingRoles && setConfirmRoleOpen(false)}
        title="Confirm role changes"
        subtitle="Verify the permissions being granted before saving."
        footer={
          <>
            <Button
              variant="secondary"
              disabled={savingRoles}
              onClick={() => setConfirmRoleOpen(false)}
            >
              Cancel
            </Button>

            <Button
              disabled={savingRoles}
              onClick={handleSaveRoles}
            >
              {savingRoles ? "Saving..." : "Confirm and Save"}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-sm font-bold text-slate-900">
            {user.fullName} · {user.employeeNumber}
          </p>

          <AlertBanner
            tone="warning"
            title="Existing roles will be replaced"
          >
            Only the roles selected below will remain assigned to this user.
          </AlertBanner>

          <AlertBanner tone="info" title="Proposed roles">
            {formatRoleList(selectedRoles)}
          </AlertBanner>
        </div>
      </Modal>

      <Modal
        open={confirmStatusOpen}
        onClose={() => !savingStatus && setConfirmStatusOpen(false)}
        title={
          user.isActive
            ? "Deactivate user account?"
            : "Activate user account?"
        }
        subtitle={
          user.isActive
            ? `Deactivate ${user.fullName}'s account without deleting historical records.`
            : `Restore sign-in access for ${user.fullName}'s account.`
        }
        footer={
          <>
            <Button
              variant="secondary"
              disabled={savingStatus}
              onClick={() => setConfirmStatusOpen(false)}
            >
              Cancel
            </Button>

            <Button
              variant={user.isActive ? "danger" : "primary"}
              disabled={savingStatus}
              onClick={handleToggleStatus}
            >
              {savingStatus
                ? "Saving..."
                : user.isActive
                  ? "Deactivate"
                  : "Activate"}
            </Button>
          </>
        }
      >
        {user.isActive ? (
          <AlertBanner tone="warning" title="Sign-in will be disabled">
            Existing ticket and audit relationships are retained.
          </AlertBanner>
        ) : (
          <AlertBanner tone="info" title="Sign-in will be restored">
            The user will regain access according to assigned roles.
          </AlertBanner>
        )}
      </Modal>
    </DashboardLayout>
  );
}
