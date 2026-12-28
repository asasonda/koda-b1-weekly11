const ICON_TONES = {
  blue: "bg-[#EEF2FF] text-blue-600",
  amber: "bg-[#FEF3C7] text-[#B45309]",
  green: "bg-[#DCFCE7] text-[#15803D]",
};

export function StatCard({
  icon: Icon,
  value,
  label,
  tone = "blue",
  className = "",
}) {
  return (
    <div
      className={`min-w-0 rounded-xl border border-slate-200 bg-white p-4 transition-shadow hover:shadow-sm lg:p-5 ${className}`}
    >
      <div
        className={`mb-2.5 flex h-8 w-8 items-center justify-center rounded-lg lg:mb-3 lg:h-9 lg:w-9 ${ICON_TONES[tone] || ICON_TONES.blue}`}
      >
        {Icon && <Icon className="h-4 w-4 lg:h-5 lg:w-5" strokeWidth={1.8} />}
      </div>
      <div className="text-xl font-bold tracking-tight text-slate-900 lg:text-[28px] lg:leading-tight">
        {value}
      </div>
      <p className="mt-0.5 text-[11px] font-medium text-slate-500 lg:text-xs">
        {label}
      </p>
    </div>
  );
}
