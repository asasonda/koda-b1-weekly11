const BADGE_STYLES = {
  green: "bg-[#DCFCE7] text-[#166534] [&>span]:bg-[#16A34A]",
  blue: "bg-[#DBEAFE] text-[#1D4ED8] [&>span]:bg-[#2563EB]",
  indigo: "bg-[#E0E7FF] text-[#3730A3] [&>span]:bg-[#4F46E5]",
  amber: "bg-[#FEF3C7] text-[#92400E] [&>span]:bg-[#D97706]",
  red: "bg-[#FEE2E2] text-[#B91C1C] [&>span]:bg-[#DC2626]",
  slate: "bg-[#F1F5F9] text-[#475569] [&>span]:bg-[#64748B]",
};

const LABEL_TONE = {
  active: "green",
  inactive: "slate",
  open: "blue",
  "in progress": "indigo",
  in_progress: "indigo",
  "on hold": "amber",
  on_hold: "amber",
  resolved: "green",
  closed: "slate",
  cancelled: "red",
  "awaiting approval": "amber",
  pending: "amber",
  approved: "green",
  rejected: "red",
  "not required": "slate",
  not_required: "slate",
  low: "slate",
  medium: "blue",
  high: "amber",
  urgent: "red",
  critical: "red",
  requester: "indigo",
  agent: "indigo",
  supervisor: "indigo",
  admin: "indigo",
};

const DISPLAY_LABELS = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  ON_HOLD: "On Hold",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
  CANCELLED: "Cancelled",
  PENDING: "Awaiting Approval",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  NOT_REQUIRED: "Not Required",
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
  CRITICAL: "Critical",
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  REQUESTER: "Requester",
  AGENT: "Agent",
  SUPERVISOR: "Supervisor",
  ADMIN: "Admin",
};

export function StatusBadge({ label, status, tone, showDot = true, className = "" }) {
  const raw = label || status || "";
  const display = DISPLAY_LABELS[raw] || raw;
  const resolvedTone =
    tone || LABEL_TONE[raw.toLowerCase()] || LABEL_TONE[display.toLowerCase()] || "slate";

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${BADGE_STYLES[resolvedTone] || BADGE_STYLES.slate} ${className}`}
    >
      {showDot && <span className="h-1.5 w-1.5 rounded-full" />}
      {display}
    </span>
  );
}
