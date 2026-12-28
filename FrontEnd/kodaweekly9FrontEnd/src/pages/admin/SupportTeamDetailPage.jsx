import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, Search } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { DataTable } from "../../components/ui/DataTable";
import { Pagination } from "../../components/ui/Pagination";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { Modal } from "../../components/ui/Modal";
import { Toggle } from "../../components/ui/Toggle";
import { AlertBanner } from "../../components/ui/AlertBanner";
import adminApi from "../../api/adminApi";

export function SupportTeamDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [team, setTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [totalMembers, setTotalMembers] = useState(0);

  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    active: true,
  });

  const [eligibleUsers, setEligibleUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedMemberRole, setSelectedMemberRole] = useState("");
  const [memberLoading, setMemberLoading] = useState(false);
  const [memberError, setMemberError] = useState("");

  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [memberTarget, setMemberTarget] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function fetchTeamDetail() {
      try {
        setLoading(true);
        setError("");

        const [teamResponse, memberResponse] = await Promise.all([
          adminApi.getSupportTeamById(id),
          adminApi.getSupportTeamMembers({
            supportTeamId: id,
            page,
            size: pageSize,
          }),
        ]);

        if (ignore) return;

        setTeam(teamResponse);

        const mappedMembers = (memberResponse.items ?? []).map((member) => {
          const name = member.fullName || member.userName || "Unknown";

          return {
            ...member,
            name,
            role: member.memberRole,
            active: member.isActive,
            initial: name
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase(),
          };
        });

        setMembers(mappedMembers);
        setTotalMembers(memberResponse.totalElements ?? 0);
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load support team details.");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchTeamDetail();

    return () => {
      ignore = true;
    };
  }, [id, page, pageSize, reloadKey]);

  const supervisorCount = members.filter(
    (member) => member.role === "SUPERVISOR" && member.active,
  ).length;

  const agentCount = members.filter(
    (member) => member.role === "AGENT" && member.active,
  ).length;

  const handleSaveTeam = async () => {
    try {
      setError("");

      await adminApi.updateSupportTeam(id, {
        name: editForm.name,
        description: editForm.description,
        isActive: editForm.active,
      });

      setEditOpen(false);
      setReloadKey((prev) => prev + 1);
    } catch (err) {
      setError(err.message || "Failed to update support team.");
    }
  };

  const handleToggleMember = async () => {
    if (!memberTarget) return;

    try {
      setError("");

      await adminApi.changeSupportTeamMemberActive(
        memberTarget.id,
        !memberTarget.active,
      );

      setMemberTarget(null);
      setReloadKey((prev) => prev + 1);
    } catch (err) {
      setError(err.message || "Failed to update member status.");
    }
  };

  useEffect(() => {
    if (!addMemberOpen || !memberSearch.trim()) return;

    let ignore = false;

    async function searchEligibleUsers() {
      try {
        setMemberLoading(true);
        setMemberError("");

        const [agentsResponse, supervisorsResponse] = await Promise.all([
          adminApi.getUsers({
            keyword: memberSearch.trim(),
            role: "AGENT",
            active: true,
            page: 0,
            size: 10,
          }),
          adminApi.getUsers({
            keyword: memberSearch.trim(),
            role: "SUPERVISOR",
            active: true,
            page: 0,
            size: 10,
          }),
        ]);

        if (ignore) return;

        const users = [
          ...(agentsResponse.items ?? []),
          ...(supervisorsResponse.items ?? []),
        ];

        setEligibleUsers(
          Array.from(new Map(users.map((user) => [user.id, user])).values()),
        );
      } catch (err) {
        if (!ignore) {
          setMemberError(err.message || "Failed to search users.");
          setEligibleUsers([]);
        }
      } finally {
        if (!ignore) setMemberLoading(false);
      }
    }

    searchEligibleUsers();

    return () => {
      ignore = true;
    };
  }, [addMemberOpen, memberSearch]);

  const handleSelectUser = (user) => {
    setSelectedUser(user);

    const eligibleRoles = user.roles
      .map((role) => role.replace("ROLE_", ""))
      .filter((role) => ["AGENT", "SUPERVISOR"].includes(role));

    setSelectedMemberRole(
      eligibleRoles.includes("AGENT") ? "AGENT" : eligibleRoles[0] || "",
    );
  };

  const handleAddMember = async () => {
    if (!selectedUser || !selectedMemberRole) return;

    try {
      setMemberError("");

      await adminApi.createSupportTeamMember({
        supportTeamId: Number(id),
        userId: selectedUser.id,
        memberRole: selectedMemberRole,
      });

      setAddMemberOpen(false);
      setMemberSearch("");
      setSelectedUser(null);
      setSelectedMemberRole("");

      setReloadKey((prev) => prev + 1);
    } catch (err) {
      setMemberError(err.message || "Failed to add team member.");
    }
  };

  const columns = [
    {
      key: "name",
      label: "MEMBER",
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEF2FF] text-xs font-semibold text-[#2563EB]">
            {row.initial}
          </span>
          <span className="font-semibold text-slate-900">{row.name}</span>
        </div>
      ),
    },
    {
      key: "role",
      label: "ROLE",
      render: (row) => <StatusBadge status={row.role} />,
    },
    {
      key: "status",
      label: "MEMBERSHIP STATUS",
      render: (row) => (
        <StatusBadge status={row.active ? "ACTIVE" : "INACTIVE"} />
      ),
    },
    {
      key: "action",
      label: "ACTION",
      render: (row) => (
        <button
          type="button"
          onClick={() => setMemberTarget(row)}
          className="font-semibold text-[#2563EB] hover:underline"
        >
          {row.active ? "Deactivate" : "Activate"}
        </button>
      ),
    },
  ];

  if (loading && !team) {
    return (
      <DashboardLayout role="admin">
        <p className="text-sm text-slate-500">Loading support team...</p>
      </DashboardLayout>
    );
  }

  if (!team) {
    return (
      <DashboardLayout role="admin">
        <Button variant="secondary" onClick={() => navigate("/admin/teams")}>
          <ArrowLeft className="h-4 w-4" />
          Back to Support Teams
        </Button>
        <div className="mt-4">
          <AlertBanner tone="warning" title="Unable to load support team">
            {error || "Support team not found."}
          </AlertBanner>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      role="admin"
      breadcrumbs={[
        { label: "Administration" },
        { label: `Support Teams / ${team.name}` },
      ]}
    >
      <button
        type="button"
        onClick={() => navigate("/admin/teams")}
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Support Teams
      </button>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
            {team.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{team.description}</p>
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            setEditForm({
              name: team.name,
              description: team.description || "",
              active: team.isActive,
            });
            setEditOpen(true);
          }}
        >
          Edit Team
        </Button>
      </div>

      <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-bold text-slate-900">Team summary</h2>
          <StatusBadge status={team.isActive ? "ACTIVE" : "INACTIVE"} />
        </div>
        <p className="mt-1.5 text-[13px] text-slate-500">
          Routing is {team.isActive ? "enabled" : "disabled"} for active
          categories. Team members include {supervisorCount} supervisor and{" "}
          {agentCount} agent.
        </p>
      </section>

      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Members</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Manage which users can access this team.
          </p>
        </div>
        <Button onClick={() => setAddMemberOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Member
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={members}
        rowKey="id"
        emptyMessage={
          loading ? "Loading members..." : "No team members assigned."
        }
        footer={
          <Pagination
            page={page + 1}
            pageSize={pageSize}
            total={totalMembers}
            itemLabel="members"
          />
        }
      />

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Support Team"
        subtitle="Update team details and routing status."
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button disabled={!editForm.name.trim()} onClick={handleSaveTeam}>
              Save Changes
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            id="editTeamName"
            label="Team Name"
            required
            value={editForm.name}
            onChange={(e) =>
              setEditForm((prev) => ({ ...prev, name: e.target.value }))
            }
          />
          <Input
            id="editTeamDesc"
            label="Description"
            value={editForm.description}
            onChange={(e) =>
              setEditForm((prev) => ({ ...prev, description: e.target.value }))
            }
          />
          <Toggle
            label="Active"
            description="Inactive teams cannot receive new routing or assignments."
            checked={editForm.active}
            onChange={(active) => setEditForm((prev) => ({ ...prev, active }))}
          />
        </div>
      </Modal>

      <Modal
        open={addMemberOpen}
        onClose={() => {
          setAddMemberOpen(false);
          setMemberSearch("");
          setEligibleUsers([]);
          setSelectedUser(null);
          setSelectedMemberRole("");
          setMemberError("");
        }}
        title="Add Team Member"
        subtitle="Choose an active user with an eligible role."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setAddMemberOpen(false);
                setMemberSearch("");
                setEligibleUsers([]);
                setSelectedUser(null);
                setSelectedMemberRole("");
                setMemberError("");
              }}
            >
              Cancel
            </Button>

            <Button
              disabled={!selectedUser || !selectedMemberRole}
              onClick={handleAddMember}
            >
              Add Member
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            id="memberSearch"
            label="User"
            required
            icon={Search}
            placeholder="Search eligible users"
            value={memberSearch}
            onChange={(e) => {
              setMemberSearch(e.target.value);
              setSelectedUser(null);
              setSelectedMemberRole("");
            }}
          />

          {!memberSearch.trim() && (
            <AlertBanner tone="info" title="Search for a user">
              Enter a name or username to find active agents and supervisors.
            </AlertBanner>
          )}

          {memberSearch.trim() && memberLoading && (
            <AlertBanner tone="info" title="Searching users">
              Please wait while we search.
            </AlertBanner>
          )}

          {memberSearch.trim() && !memberLoading && memberError && (
            <AlertBanner tone="warning" title="Unable to search users">
              {memberError}
            </AlertBanner>
          )}

          {memberSearch.trim() &&
            !memberLoading &&
            !memberError &&
            eligibleUsers.length === 0 && (
              <AlertBanner tone="info" title="No eligible users found">
                No active agents or supervisors match your search.
              </AlertBanner>
            )}

          {memberSearch.trim() &&
            !memberLoading &&
            !memberError &&
            eligibleUsers.length > 0 && (
              <div className="max-h-52 space-y-2 overflow-y-auto">
                {eligibleUsers.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => handleSelectUser(user)}
                    className={`w-full rounded-lg border p-3 text-left transition ${
                      selectedUser?.id === user.id
                        ? "border-[#2563EB] bg-[#EEF2FF]"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-900">
                      {user.fullName}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      @{user.userName} · {user.email}
                    </p>
                  </button>
                ))}
              </div>
            )}

          {selectedUser && (
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Member Role
              </label>

              <select
                value={selectedMemberRole}
                onChange={(e) => setSelectedMemberRole(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#2563EB]"
              >
                {selectedUser.roles
                  .map((role) => role.replace("ROLE_", ""))
                  .filter((role) => ["AGENT", "SUPERVISOR"].includes(role))
                  .map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
              </select>
            </div>
          )}
        </div>
      </Modal>

      <Modal
        open={Boolean(memberTarget)}
        onClose={() => setMemberTarget(null)}
        title={
          memberTarget?.active
            ? "Deactivate membership?"
            : "Activate membership?"
        }
        subtitle={
          memberTarget?.active
            ? `Remove ${memberTarget?.name} from active assignments in ${team.name}.`
            : `Restore ${memberTarget?.name}'s active membership in ${team.name}.`
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setMemberTarget(null)}>
              Cancel
            </Button>
            <Button
              variant={memberTarget?.active ? "danger" : "primary"}
              onClick={handleToggleMember}
            >
              {memberTarget?.active ? "Deactivate" : "Activate"}
            </Button>
          </>
        }
      >
        <AlertBanner
          tone={memberTarget?.active ? "warning" : "info"}
          title={
            memberTarget?.active
              ? "Existing ticket history is kept"
              : "Team access will be restored"
          }
        >
          {memberTarget?.active
            ? "The member will no longer receive new ticket assignments for this team."
            : "The member can receive assignments and review tickets for this team."}
        </AlertBanner>
      </Modal>
    </DashboardLayout>
  );
}
