import { useNavigate } from "react-router-dom";
import { Headphones } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Button } from "../../components/ui/Button";

export function ErrorStatePage({
  code,
  title,
  description,
  actionLabel = "Back to Dashboard",
  onAction,
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] p-4">
      <div className="w-full max-w-[440px] rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
        <div className="mb-5 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]">
            <Headphones className="h-4 w-4 text-white" />
          </div>
          <span className="text-base font-bold tracking-tight text-slate-900">
            KodaDesk
          </span>
        </div>

        <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
          {code}
        </p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
          {title}
        </h1>
        <p className="mt-2 text-[13px] text-slate-500">{description}</p>

        <Button onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
      </div>
    </div>
  );
}

export function AccessDeniedPage() {
  const navigate = useNavigate();
  return (
    <ErrorStatePage
      code="403"
      title="Access Denied"
      description="You don't have permission to view this resource."
      actionLabel="Back to Dashboard"
      onAction={() => navigate("/login")}
    />
  );
}

export function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <ErrorStatePage
      code="404"
      title="Not Found"
      description="This resource was not found or is no longer available."
      actionLabel="Back to Dashboard"
      onAction={() => navigate("/login")}
    />
  );
}

export function SessionExpiredPage() {
  const navigate = useNavigate();
  return (
    <ErrorStatePage
      code="401"
      title="Session Expired"
      description="Sign in again to continue working in KodaDesk."
      actionLabel="Back to Sign In"
      onAction={() => navigate("/login")}
    />
  );
}

export function NetworkErrorPage({ onRetry }) {
  return (
    <ErrorStatePage
      code="NETWORK ERROR"
      title="Couldn't Load Workspace"
      description="Check your connection and try again."
      actionLabel="Retry"
      onAction={onRetry || (() => window.location.reload())}
    />
  );
}

export function LoadingWorkspace({ role = "requester" }) {
  return (
    <DashboardLayout
      role={role}
      breadcrumbs={[{ label: "Workspace" }, { label: "Loading Workspace" }]}
    >
      <div className="mb-6">
        <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
          Loading Workspace
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Retrieving your latest data...
        </p>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
        <div className="h-4 w-full animate-pulse rounded-md bg-slate-200/80" />
        {[1, 2, 3, 4, 5].map((n) => (
          <div
            key={n}
            className="h-11 w-full animate-pulse rounded-lg bg-slate-200/70"
          />
        ))}
      </div>
    </DashboardLayout>
  );
}
