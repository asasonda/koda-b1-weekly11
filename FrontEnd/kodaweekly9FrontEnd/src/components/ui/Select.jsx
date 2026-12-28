import { ChevronDown } from "lucide-react";

export function Select({
  label,
  id,
  required = false,
  error,
  options = [],
  placeholder,
  className = "",
  containerClassName = "",
  ...props
}) {
  return (
    <div className={containerClassName}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-semibold text-slate-800"
        >
          {label}
          {required && <span className="ml-0.5 text-slate-900">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          id={id}
          required={required}
          className={`w-full appearance-none rounded-lg border bg-white py-2 pl-3.5 pr-9 text-[13px] text-slate-800 transition-colors focus:outline-none focus:ring-2 disabled:bg-slate-100 disabled:text-slate-500 ${
            error
              ? "border-red-300 focus:border-red-500 focus:ring-red-200"
              : "border-slate-200 focus:border-[#2563EB] focus:ring-[#2563EB]/20"
          } ${className}`}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => {
            const value = typeof opt === "object" ? opt.value : opt;
            const text = typeof opt === "object" ? opt.label : opt;
            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
