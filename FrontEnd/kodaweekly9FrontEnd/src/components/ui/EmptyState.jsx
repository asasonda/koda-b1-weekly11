export function EmptyState({ title, description, action, className = "" }) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-12 text-center ${className}`}
    >
      <h3 className="text-[15px] font-bold text-slate-900">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-xs text-slate-500 sm:text-[13px]">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
