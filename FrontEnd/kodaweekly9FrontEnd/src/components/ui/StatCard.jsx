export function StatCard({ icon: Icon, value, label, className = "" }) {
  return (
    <div
      className={`min-w-0 rounded-xl border border-slate-200 bg-white p-4 transition-shadow hover:shadow-sm lg:p-3  ${className}`}
    >
      <div className="rounded-lg mb-2.5 flex h-7 w-7 items-center bg-[#EEF2FF] justify-center text-blue-600 lg:mb-3 lg:h-8 lg:w-8">
        {Icon && <Icon className="h-4 w-4 lg:h-5 lg:w-5" strokeWidth={1.8} />}
      </div>
      <div className="text-xl font-bold tracking-tight text-slate-900 lg:text-2xl">
        {value}
      </div>
      <p className="mt-0.5 text-[11px] font-medium text-slate-500 lg:text-xs">
        {label}
      </p>
    </div>
  );
}