import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Clock } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Button } from "../../components/ui/Button";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { Modal } from "../../components/ui/Modal";
import { AlertBanner } from "../../components/ui/AlertBanner";
import { MOCK_APPROVALS } from "../../data/mockData";

export function ApprovalDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const initial = MOCK_APPROVALS.find((a) => a.id === id) || MOCK_APPROVALS[0];

  const [approval, setApproval] = useState(initial);
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");

  const isPending = approval.approvalStatus === "PENDING";
  const isSelfSubmitted = approval.requester === "Dimas";

  const handleApprove = () => {
    setApproval((prev) => ({
      ...prev,
      approvalStatus: "APPROVED",
      decidedBy: "Dimas",
      decidedAt: "22 Dec 2026, 10:20 WIB",
      activity: [
        {
          id: `ap-${Date.now()}`,
          text: "Approved · Dimas",
          time: "22 Dec 2026 · 10:20 WIB",
        },
        ...prev.activity,
      ],
    }));
    setApproveOpen(false);
  };

  const handleReject = () => {
    if (!reason.trim()) {
      setReasonError("Rejection reason is required.");
      return;
    }
    setApproval((prev) => ({
      ...prev,
      approvalStatus: "REJECTED",
      decidedBy: "Dimas",
      decidedAt: "22 Dec 2026, 10:20 WIB",
      rejectionReason: reason.trim(),
      activity: [
        {
          id: `ap-${Date.now()}`,
          text: "Rejected · Dimas",
          time: "22 Dec 2026 · 10:20 WIB",
        },
        ...prev.activity,
      ],
    }));
    setReason("");
    setReasonError("");
    setRejectOpen(false);
  };

  return (
    <DashboardLayout
      role="supervisor"
      unreadCount={1}
      breadcrumbs={[
        { label: "Workspace" },
        { label: "Approval Requests" },
        { label: approval.ticketId },
      ]}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
            Approval Request / {approval.ticketId}
          </p>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight text-slate-900">
            {approval.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review the request and its approval history · {approval.supportTeam}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-2 font-medium">
              Ticket status <StatusBadge status={approval.ticketStatus} />
            </span>
            <span className="inline-flex items-center gap-2 font-medium">
              Approval status <StatusBadge status={approval.approvalStatus} />
            </span>
            <span className="inline-flex items-center gap-2 font-medium">
              Priority <StatusBadge status={approval.priority} />
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {isPending ? (
            <>
              <Button
                variant="secondary"
                disabled={isSelfSubmitted}
                onClick={() => setRejectOpen(true)}
              >
                Reject
              </Button>
              <Button
                disabled={isSelfSubmitted}
                onClick={() => setApproveOpen(true)}
              >
                Approve
              </Button>
            </>
          ) : (
            <Button
              variant="secondary"
              onClick={() => navigate("/supervisor/approvals")}
            >
              Back to Requests
            </Button>
          )}
        </div>
      </div>

      {isSelfSubmitted && isPending && (
        <AlertBanner tone="warning" hideIcon className="mb-5">
          You cannot approve a request you submitted.
        </AlertBanner>
      )}

      {approval.approvalStatus === "APPROVED" && (
        <AlertBanner tone="success" className="mb-5">
          Request approved. The ticket remains Open until an assigned agent starts
          work.
        </AlertBanner>
      )}

      {approval.approvalStatus === "REJECTED" && (
        <AlertBanner tone="warning" className="mb-5">
          Request rejected. The ticket remains Open; work cannot begin.
        </AlertBanner>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900">
              Request Description
            </h2>
            <p className="mt-2.5 text-[13px] leading-relaxed text-slate-700">
              {approval.description}
            </p>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900">Activity</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Ticket and approval events visible to your team.
            </p>

            <div className="mt-4 divide-y divide-slate-100">
              {approval.activity.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-4 py-3 text-[13px]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#2563EB]">
                      <Clock className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-semibold text-slate-900">
                      {ev.text}
                    </span>
                  </div>
                  <span className="whitespace-nowrap text-xs text-slate-500">
                    {ev.time}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-base font-bold text-slate-900">
              Ticket Information
            </h2>
            <dl className="divide-y divide-slate-100 text-xs">
              {[
                ["Requester", approval.requester],
                ["Category", approval.category],
                ["Ticket type", approval.ticketType],
                ["Support team", approval.supportTeam],
                ["Assignee", approval.assignee || "Unassigned"],
                ["Created at", approval.requestedAt],
                ["Last updated", approval.decidedAt || approval.requestedAt],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <dt className="text-slate-500">{label}</dt>
                  <dd className="font-semibold text-slate-900">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-base font-bold text-slate-900">Approval</h2>
            <StatusBadge status={approval.approvalStatus} />

            <dl className="mt-3 divide-y divide-slate-100 text-xs">
              {approval.decidedBy ? (
                <>
                  <div className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="text-slate-500">Decided by</dt>
                    <dd className="font-semibold text-slate-900">
                      {approval.decidedBy}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="text-slate-500">Decided at</dt>
                    <dd className="font-semibold text-slate-900">
                      {approval.decidedAt}
                    </dd>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="text-slate-500">Requested by</dt>
                    <dd className="font-semibold text-slate-900">
                      {approval.requester}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="text-slate-500">Requested at</dt>
                    <dd className="font-semibold text-slate-900">
                      {approval.requestedAt}
                    </dd>
                  </div>
                </>
              )}
            </dl>

            {approval.rejectionReason && (
              <div className="mt-3 border-t border-slate-100 pt-3">
                <p className="text-xs font-bold text-slate-900">
                  Rejection Reason
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {approval.rejectionReason}
                </p>
              </div>
            )}

            {approval.resolutionSummary && (
              <div className="mt-3 border-t border-slate-100 pt-3">
                <p className="text-xs font-bold text-slate-900">
                  Resolution Summary
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {approval.resolutionSummary}
                </p>
              </div>
            )}
          </section>
        </div>
      </div>

      <Modal
        open={approveOpen}
        onClose={() => setApproveOpen(false)}
        title="Approve request?"
        subtitle={`This approves ${approval.ticketId} and keeps the ticket Open until an assigned agent starts work.`}
        maxWidth="max-w-[440px]"
        footer={
          <>
            <Button variant="secondary" onClick={() => setApproveOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleApprove}>Approve Request</Button>
          </>
        }
      />

      <Modal
        open={rejectOpen}
        onClose={() => {
          setRejectOpen(false);
          setReasonError("");
        }}
        title="Reject request"
        subtitle={`Provide a rejection reason for ${approval.ticketId}. This will be recorded in ticket history and audit logs.`}
        maxWidth="max-w-[460px]"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setRejectOpen(false);
                setReasonError("");
              }}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleReject}>
              Reject Request
            </Button>
          </>
        }
      >
        <div>
          <label
            htmlFor="rejectionReason"
            className="mb-1.5 block text-xs font-semibold text-slate-800"
          >
            Rejection Reason *
          </label>
          <textarea
            id="rejectionReason"
            rows={4}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (reasonError) setReasonError("");
            }}
            placeholder="Explain why this request is being rejected..."
            className={`w-full rounded-lg border p-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              reasonError
                ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                : "border-slate-200 focus:border-[#2563EB] focus:ring-[#2563EB]/20"
            }`}
          />
          {reasonError && (
            <p className="mt-1 text-xs text-red-600">{reasonError}</p>
          )}
        </div>
      </Modal>
    </DashboardLayout>
  );
}
