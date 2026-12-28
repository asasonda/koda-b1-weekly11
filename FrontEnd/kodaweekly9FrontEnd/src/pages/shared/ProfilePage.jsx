import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Modal } from "../../components/ui/Modal";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { useAuth } from "../../context/useAuth";

const PROFILE_BY_ROLE = {
  admin: {
    name: "Maya",
    username: "maya",
    employeeNo: "EMP-104",
    email: "maya@kodadesk.example",
    roleLabel: "ADMIN",
    initial: "M",
  },
  supervisor: {
    name: "Dimas",
    username: "dimas",
    employeeNo: "EMP-102",
    email: "dimas@kodadesk.example",
    roleLabel: "SUPERVISOR",
    initial: "D",
  },
  agent: {
    name: "Bayu",
    username: "bayu",
    employeeNo: "EMP-103",
    email: "bayu@kodadesk.example",
    roleLabel: "AGENT",
    initial: "B",
  },
  requester: {
    name: "Rani",
    username: "rani",
    employeeNo: "EMP-101",
    email: "rani@kodadesk.example",
    roleLabel: "REQUESTER",
    initial: "R",
  },
};

export function ProfilePage({ role = "requester" }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const profile = PROFILE_BY_ROLE[role] || PROFILE_BY_ROLE.requester;

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <DashboardLayout
      role={role}
      breadcrumbs={[{ label: "Workspace" }, { label: "My Profile" }]}
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Your account information and access.
          </p>
        </div>

        <Button variant="secondary" onClick={() => setConfirmLogout(true)}>
          Logout
        </Button>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EEF2FF] text-sm font-bold text-[#2563EB]">
            {profile.initial}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">{profile.name}</h2>
            <StatusBadge status={profile.roleLabel} className="mt-0.5" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input id="fullName" label="Full name" value={profile.name} disabled />
          <Input id="username" label="Username" value={profile.username} disabled />
          <Input
            id="employeeNo"
            label="Employee number"
            value={profile.employeeNo}
            disabled
          />
          <Input
            id="email"
            label="Email"
            value={profile.email || "Not available"}
            disabled
          />
        </div>
      </section>

      <Modal
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        title="Sign out of KodaDesk?"
        subtitle="Your session on this device will end and you will return to sign in."
        maxWidth="max-w-[440px]"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmLogout(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleLogout}>
              Logout
            </Button>
          </>
        }
      />
    </DashboardLayout>
  );
}
