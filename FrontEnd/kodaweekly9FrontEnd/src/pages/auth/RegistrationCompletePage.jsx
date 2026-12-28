import { Link } from "react-router-dom";
import { Headphones } from "lucide-react";

export function RegistrationCompletePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] p-4">
      <div className="w-full max-w-[440px] rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
        <div className="mb-5 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]">
            <Headphones className="h-4 w-4 text-white" />
          </div>
          <span className="text-base font-bold tracking-tight text-slate-900">
            KodaDesk
          </span>
        </div>

        <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
          Account Created
        </p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
          Registration Complete
        </h1>
        <p className="mt-2 text-[13px] text-slate-500">
          Your Requester account is ready. Sign in to continue.
        </p>

        <Link
          to="/login"
          className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#2563EB] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
        >
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
