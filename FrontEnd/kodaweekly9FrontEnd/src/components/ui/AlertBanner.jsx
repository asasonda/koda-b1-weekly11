import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";

const TONES = {
  info: {
    wrap: "bg-[#EEF4FF] text-[#1D4ED8] border-[#DBEAFE]",
    icon: Info,
  },
  success: {
    wrap: "bg-[#ECFDF3] text-[#166534] border-[#BBF7D0]",
    icon: CheckCircle2,
  },
  warning: {
    wrap: "bg-[#FEF7DB] text-[#92400E] border-[#FDE68A]",
    icon: AlertTriangle,
  },
  danger: {
    wrap: "bg-[#FEECEC] text-[#B91C1C] border-[#FECACA]",
    icon: AlertCircle,
  },
};

export function AlertBanner({
  tone = "info",
  title,
  children,
  action,
  hideIcon = false,
  className = "",
}) {
  const cfg = TONES[tone] || TONES.info;
  const Icon = cfg.icon;

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs sm:text-[13px] ${cfg.wrap} ${className}`}
    >
      <div className="flex items-start gap-2.5">
        {!hideIcon && <Icon className="mt-0.5 h-4 w-4 shrink-0" />}
        <div>
          {title && <p className="font-semibold">{title}</p>}
          {children && <div className={title ? "mt-0.5" : "font-medium"}>{children}</div>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
