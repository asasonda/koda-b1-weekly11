import { Outlet } from "react-router-dom";

export function AuthLayout() {
  return (
    <div className="min-h-screen grid lg:grid-cols-[472px_1fr] bg-[#f4f6f9]">
      <aside className="hidden lg:flex flex-col justify-between bg-[#0c1d37] text-white p-10 lg:sticky lg:top-0 lg:h-screen">
        <div className="flex items-center gap-3 font-semibold text-lg">
          <span className="inline-flex h-12 w-9 items-center justify-center rounded-lg">
            <img
              src="/images/logo/logo.png"
              alt="KodaDesk Logo"
              className="h-full w-full object-cover"
            />
          </span>
          <span>KodaDesk</span>
        </div>

        <div className="space-y-4">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#C4D2E7] uppercase">
            Internal Service Desk
          </p>
          <h1 className="text-4xl font-bold leading-tight">
            Support that keeps work moving.
          </h1>
          <p className="text-sm text-[#C4D2E7] leading-relaxed">
            Submit requests, follow their progress, and connect with your
            support team in one place.
          </p>
          <div className="h-1 w-10 bg-[#1d4ed8] rounded-full" />
        </div>

        <p className="text-[11px] text-[#C4D2E7] uppercase">
          KodaDesk / Employee Workspace
        </p>
      </aside>

      <main className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md rounded-2xl bg-white p-7 sm:p-8 shadow-sm border border-slate-200/70">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
