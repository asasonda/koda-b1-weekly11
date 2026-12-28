export function Toggle({
  checked = false,
  onChange,
  label,
  description,
  disabled = false,
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-[#F4F6FB] px-4 py-3.5">
      <div>
        <p className="text-[13px] font-semibold text-slate-900">{label}</p>
        {description && (
          <p className="mt-0.5 text-xs text-slate-500">{description}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 disabled:cursor-not-allowed disabled:opacity-50 ${
          checked ? "bg-[#2563EB]" : "bg-slate-500"
        }`}
      >
        <span
          className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5.5" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}
