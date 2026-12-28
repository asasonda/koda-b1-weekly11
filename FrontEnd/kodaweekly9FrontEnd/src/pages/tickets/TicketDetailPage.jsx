import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Clock, Download, FileText, Paperclip } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Button } from "../../components/ui/Button";
import { Select } from "../../components/ui/Select";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { Modal } from "../../components/ui/Modal";
import { AlertBanner } from "../../components/ui/AlertBanner";
import { MOCK_TICKETS } from "../../data/mockData";

export function TicketDetailPage({ role = "requester" }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const initial = MOCK_TICKETS.find((t) => t.id === id) || MOCK_TICKETS[0];
  const [ticket, setTicket] = useState(initial);
  const [replyTab, setReplyTab] = useState("PUBLIC");
  const [replyText, setReplyText] = useState("");
  const [notice, setNotice] = useState("");

  const [cancelOpen, setCancelOpen] = useState(false);
  const [reopenOpen, setReopenOpen] = useState(false);
  const [confirmResolveOpen, setConfirmResolveOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(ticket.assignee || "Bayu");
  const [resolveOpen, setResolveOpen] = useState(false);
  const [resolutionText, setResolutionText] = useState("");

  const isStaff = role === "supervisor" || role === "agent";
  const backPath =
    role === "supervisor"
      ? "/supervisor/tickets"
      : role === "agent"
        ? "/agent/tickets"
        : "/requester/tickets";
  const backLabel =
    role === "supervisor"
      ? "Team Tickets"
      : role === "agent"
        ? "Assigned Tickets"
        : "My Tickets";

  const visibleComments = ticket.comments.filter((c) =>
    isStaff ? true : c.visibility === "PUBLIC"
  );

  const addActivity = (text) => ({
    id: `act-${Date.now()}`,
    text,
    time: "22 Dec 2026 · 10:20 WIB",
  });

  const handleSendReply = () => {
    if (!replyText.trim()) return;
    const author =
      role === "supervisor" ? "Dimas" : role === "agent" ? "Bayu" : "Rani";
    const comment = {
      id: `c-${Date.now()}`,
      author,
      role: role.charAt(0).toUpperCase() + role.slice(1),
      initial: author[0],
      visibility: replyTab,
      message: replyText.trim(),
      time: "22 Dec 2026, 10:20 WIB",
    };
    setTicket((prev) => ({
      ...prev,
      comments: [...prev.comments, comment],
    }));
    setReplyText("");
  };

  const handleAssign = () => {
    setTicket((prev) => ({
      ...prev,
      assignee: selectedAgent,
      activity: [addActivity("Agent assigned · Dimas"), ...prev.activity],
    }));
    setNotice(`${selectedAgent} was assigned to ${ticket.id}. The ticket remains Open.`);
    setAssignOpen(false);
  };

  const handleCancel = () => {
    setTicket((prev) => ({
      ...prev,
      status: "CANCELLED",
      activity: [addActivity("Ticket cancelled"), ...prev.activity],
    }));
    setCancelOpen(false);
  };

  const handleReopen = () => {
    setTicket((prev) => ({
      ...prev,
      status: "IN_PROGRESS",
      activity: [addActivity("Reopened · Rani"), ...prev.activity],
    }));
    setReopenOpen(false);
  };

  const handleConfirmResolution = () => {
    setTicket((prev) => ({
      ...prev,
      status: "CLOSED",
      activity: [addActivity("Closed · Rani"), ...prev.activity],
    }));
    setConfirmResolveOpen(false);
  };

  const handleStartWork = () => {
    setTicket((prev) => ({
      ...prev,
      status: "IN_PROGRESS",
      activity: [addActivity("In Progress · Bayu"), ...prev.activity],
    }));
    setNotice("Work started. Ticket status updated to In Progress.");
  };

  const handleAgentResolve = () => {
    if (!resolutionText.trim()) return;
    setTicket((prev) => ({
      ...prev,
      status: "RESOLVED",
      resolutionSummary: resolutionText.trim(),
      activity: [addActivity("Resolved · Bayu"), ...prev.activity],
    }));
    setResolutionText("");
    setResolveOpen(false);
  };

  const canWork =
    ticket.approvalStatus !== "PENDING" && ticket.approvalStatus !== "REJECTED";

  return (
    <DashboardLayout
      role={role}
      breadcrumbs={[{ label: "Workspace" }, { label: `Tickets / ${ticket.id}` }]}
    >
      <button
        type="button"
        onClick={() => navigate(backPath)}
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {backLabel}
      </button>

      <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-slate-900 sm:text-[28px]">
            {ticket.id} / {ticket.title}
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-medium">
              Ticket Status <StatusBadge status={ticket.status} />
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              Approval Status <StatusBadge status={ticket.approvalStatus} />
            </span>
            <StatusBadge status={ticket.priority} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {role === "requester" && ticket.status === "OPEN" && (
            <Button variant="danger" onClick={() => setCancelOpen(true)}>
              Cancel Ticket
            </Button>
          )}

          {role === "requester" && ticket.status === "RESOLVED" && (
            <>
              <Button variant="secondary" onClick={() => setReopenOpen(true)}>
                Reopen
              </Button>
              <Button onClick={() => setConfirmResolveOpen(true)}>
                Confirm Resolution
              </Button>
            </>
          )}

          {role === "supervisor" &&
            ticket.status !== "CANCELLED" &&
            ticket.status !== "CLOSED" && (
              <>
                <Button variant="secondary" onClick={() => setCancelOpen(true)}>
                  Cancel Ticket
                </Button>
                {canWork && (
                  <Button onClick={() => setAssignOpen(true)}>
                    {ticket.assignee ? "Reassign Agent" : "Assign Agent"}
                  </Button>
                )}
              </>
            )}

          {role === "agent" && ticket.status === "OPEN" && canWork && (
            <Button onClick={handleStartWork}>Start Work</Button>
          )}

          {role === "agent" && ticket.status === "IN_PROGRESS" && (
            <Button onClick={() => setResolveOpen(true)}>Resolve Ticket</Button>
          )}
        </div>
      </div>

      {notice && (
        <AlertBanner tone="success" className="mb-4">
          {notice}
        </AlertBanner>
      )}

      {!notice && ticket.status === "CANCELLED" && (
        <AlertBanner tone="danger" hideIcon title="Ticket cancelled" className="mb-4">
          No further workflow actions are available.
        </AlertBanner>
      )}

      {!notice && ticket.status === "OPEN" && ticket.approvalStatus === "PENDING" && (
        <AlertBanner tone="info" className="mb-4">
          Ticket {ticket.id} is open. Work is blocked until supervisor approval.
        </AlertBanner>
      )}

      {!notice && ticket.status === "OPEN" && ticket.approvalStatus === "NOT_REQUIRED" && (
        <AlertBanner tone="info" className="mb-4">
          Ticket {ticket.id} is open. {ticket.supportTeam} will assign an agent.
        </AlertBanner>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900">Description</h2>
            <p className="mt-2.5 text-[13px] leading-relaxed text-slate-700">
              {ticket.description}
            </p>

            {ticket.attachments?.length > 0 && (
              <div className="mt-4 space-y-2">
                {ticket.attachments.map((file) => (
                  <div
                    key={file.name}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="h-4 w-4 text-[#2563EB]" />
                      <div>
                        <p className="text-xs font-semibold text-slate-900">
                          {file.name}
                        </p>
                        <p className="text-[11px] text-slate-500">{file.size}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {ticket.status !== "CANCELLED" && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
              <h2 className="text-base font-bold text-slate-900">
                Conversation
              </h2>

              {visibleComments.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">
                  No public replies yet.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {visibleComments.map((c) =>
                    c.visibility === "INTERNAL" ? (
                      <div
                        key={c.id}
                        className="rounded-xl border border-amber-200 bg-[#FEF7DB] p-3.5"
                      >
                        <p className="text-[11px] font-bold text-[#92400E]">
                          Internal note — visible to authorized staff
                        </p>
                        <p className="mt-1 text-[13px] text-slate-800">
                          {c.message}
                        </p>
                        <p className="mt-1.5 text-[11px] text-amber-800/80">
                          {c.author} · {c.role} · {c.time}
                        </p>
                      </div>
                    ) : (
                      <div
                        key={c.id}
                        className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5"
                      >
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EEF2FF] text-[10px] font-bold text-[#2563EB]">
                            {c.initial}
                          </span>
                          <p className="text-xs font-bold text-slate-900">
                            {c.author} · {c.role}
                          </p>
                          <span className="text-[11px] text-slate-500">
                            {c.time}
                          </span>
                        </div>
                        <p className="mt-2 text-[13px] text-slate-700">
                          {c.message}
                        </p>
                      </div>
                    )
                  )}
                </div>
              )}

              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReplyTab("PUBLIC")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    replyTab === "PUBLIC"
                      ? "bg-[#EEF2FF] text-[#2563EB]"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Public Reply
                </button>
                {isStaff && (
                  <button
                    type="button"
                    onClick={() => setReplyTab("INTERNAL")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      replyTab === "INTERNAL"
                        ? "bg-[#FEF3C7] text-[#92400E]"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    Internal Note
                  </button>
                )}
              </div>

              <textarea
                rows={3}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={
                  replyTab === "INTERNAL"
                    ? "Write an internal note (hidden from requester)..."
                    : "Write a public reply..."
                }
                className="mt-2.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              />

              <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  className="hidden"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => fileRef.current?.click()}
                >
                  <Paperclip className="h-3.5 w-3.5" />
                  Attach File
                </Button>
                <Button size="sm" onClick={handleSendReply}>
                  Send Reply
                </Button>
              </div>
            </section>
          )}

          <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900">Activity</h2>
            <div className="mt-3 divide-y divide-slate-100">
              {ticket.activity.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-4 py-2.5 text-xs sm:text-[13px]"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#EEF2FF] text-[#2563EB]">
                      <Clock className="h-3 w-3" />
                    </span>
                    <span className="font-medium text-slate-800">{ev.text}</span>
                  </div>
                  <span className="whitespace-nowrap text-xs text-slate-500">
                    {ev.time}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-base font-bold text-slate-900">
              Ticket information
            </h2>
            <dl className="divide-y divide-slate-100 text-xs">
              {[
                ["Requester", ticket.requester],
                ["Category", ticket.category],
                ["Ticket Type", ticket.type],
                ["Support Team", ticket.supportTeam],
                ["Assigned Agent", ticket.assignee || "Unassigned"],
                ["Created", ticket.createdAt],
                ["Last Updated", ticket.updatedAt],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <dt className="text-slate-500">{label}</dt>
                  <dd className="text-right font-semibold text-slate-900">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-base font-bold text-slate-900">Approval</h2>
            <StatusBadge status={ticket.approvalStatus} />
            <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
              {ticket.approvalStatus === "NOT_REQUIRED" && "No approval required."}
              {ticket.approvalStatus === "PENDING" &&
                `Requested by ${ticket.requester} · ${ticket.createdAt}`}
              {ticket.approvalStatus === "APPROVED" &&
                `Decided by ${ticket.decidedBy || "Dimas"} · ${ticket.decidedAt || ticket.updatedAt}`}
              {ticket.approvalStatus === "REJECTED" &&
                `${ticket.decidedBy || "Dimas"} · ${ticket.decidedAt || ticket.updatedAt} · ${ticket.rejectionReason || "Rejected."}`}
            </p>
          </section>

          {ticket.resolutionSummary && (
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="mb-2 text-base font-bold text-slate-900">
                Resolution summary
              </h2>
              <p className="text-xs leading-relaxed text-slate-600">
                {ticket.resolutionSummary}
              </p>
            </section>
          )}
        </aside>
      </div>

      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel Ticket"
        subtitle={`Cancel ${ticket.id}? This ticket can't be worked on after it's cancelled.`}
        maxWidth="max-w-[440px]"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCancelOpen(false)}>
              Back
            </Button>
            <Button variant="danger" onClick={handleCancel}>
              Cancel Ticket
            </Button>
          </>
        }
      />

      <Modal
        open={confirmResolveOpen}
        onClose={() => setConfirmResolveOpen(false)}
        title="Confirm Resolution"
        subtitle={`Confirm that the resolution works. ${ticket.id} will be closed.`}
        maxWidth="max-w-[440px]"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setConfirmResolveOpen(false)}
            >
              Back
            </Button>
            <Button onClick={handleConfirmResolution}>
              Confirm Resolution
            </Button>
          </>
        }
      />

      <Modal
        open={reopenOpen}
        onClose={() => setReopenOpen(false)}
        title="Reopen Ticket"
        subtitle={`Reopen ${ticket.id} if the issue still isn't resolved. This returns it to In Progress.`}
        maxWidth="max-w-[440px]"
        footer={
          <>
            <Button variant="secondary" onClick={() => setReopenOpen(false)}>
              Back
            </Button>
            <Button onClick={handleReopen}>Reopen Ticket</Button>
          </>
        }
      />

      <Modal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title={ticket.assignee ? "Reassign Agent" : "Assign Agent"}
        subtitle={`Choose an eligible member of ${ticket.supportTeam}.`}
        maxWidth="max-w-[440px]"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssign}>
              {ticket.assignee ? "Reassign Agent" : "Assign Agent"}
            </Button>
          </>
        }
      >
        <Select
          id="agentSelect"
          label="Team Member"
          required
          value={selectedAgent}
          onChange={(e) => setSelectedAgent(e.target.value)}
          options={[
            { value: "Bayu", label: "Bayu (Agent · IT Support)" },
            { value: "Dimas", label: "Dimas (Supervisor · IT Support)" },
          ]}
        />
      </Modal>

      <Modal
        open={resolveOpen}
        onClose={() => setResolveOpen(false)}
        title="Resolve Ticket"
        subtitle={`Provide a short summary of how ${ticket.id} was resolved.`}
        maxWidth="max-w-[460px]"
        footer={
          <>
            <Button variant="secondary" onClick={() => setResolveOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!resolutionText.trim()}
              onClick={handleAgentResolve}
            >
              Mark Resolved
            </Button>
          </>
        }
      >
        <textarea
          rows={4}
          value={resolutionText}
          onChange={(e) => setResolutionText(e.target.value)}
          placeholder="Resolution summary..."
          className="w-full rounded-lg border border-slate-200 p-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
        />
      </Modal>
    </DashboardLayout>
  );
}
