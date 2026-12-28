const VARIANTS = {
  primary:
    "bg-[#2563EB] text-white hover:bg-[#1D4ED8] focus:ring-[#2563EB]/30 disabled:bg-slate-200 disabled:text-slate-500",
  secondary:
    "border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 focus:ring-slate-300 disabled:opacity-50",
  danger:
    "bg-[#B91C1C] text-white hover:bg-[#991B1B] focus:ring-red-300 disabled:opacity-50",
  ghost:
    "text-[#2563EB] hover:bg-blue-50 focus:ring-blue-200 disabled:opacity-50",
};

const SIZES = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-xs sm:text-[13px]",
  lg: "px-5 py-2.5 text-sm",
};

export function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className = "",
  disabled = false,
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
