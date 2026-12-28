import { useEffect } from "react";
import { ChevronDown, Headphones } from "lucide-react";

export function Sidebar({
  menuGroups = [],
  activePath = "",
  onNavigate,
  user = { name: "Maya", roleLabel: "Administrator", initial: "M" },
  onProfileClick,
  isMobileOpen = false,
  onCloseMobile,
}) {
  useEffect(() => {
    if (!isMobileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onCloseMobile?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  const handleSelect = (path) => {
    onNavigate?.(path);
    onCloseMobile?.();
  };

  return (
    <>
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-60 flex-col bg-[#11203B] text-white lg:flex">
        <div className="flex items-center gap-3 px-6 py-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]">
            <Headphones className="h-4 w-4 text-white" />
          </div>
          <span className="text-base font-semibold tracking-tight">
            KodaDesk
          </span>
        </div>

        <nav className="no-scrollbar flex-1 space-y-5 overflow-y-auto px-3 py-2">
          {menuGroups.map((group) => (
            <div key={group.group}>
              <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {group.group}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    activePath === item.path ||
                    (item.path !== "/" && activePath.startsWith(`${item.path}/`));

                  return (
                    <li key={item.path}>
                      <button
                        type="button"
                        onClick={() => handleSelect(item.path)}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                          isActive
                            ? "bg-[#2C446D] text-white"
                            : "text-slate-300 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                        <span>{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3.5">
          <button
            type="button"
            onClick={onProfileClick}
            className="flex w-full items-center justify-between rounded-lg p-1.5 text-left transition-colors hover:bg-white/5"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8EEF8] text-xs font-semibold text-[#11203B]">
                {user.initial}
              </div>
              <div>
                <p className="text-[13px] font-medium leading-tight text-white">
                  {user.name}
                </p>
                <p className="text-[11px] text-slate-400">{user.roleLabel}</p>
              </div>
            </div>
            <ChevronDown className="h-4 w-4 text-slate-400" />
          </button>
        </div>
      </aside>

      {isMobileOpen && (
        <div className="fixed inset-x-0 bottom-0 top-14 z-30 overflow-y-auto bg-[#F5F7FB] px-4 py-4 lg:hidden">
          <div className="no-scrollbar flex min-h-full flex-col gap-4 pb-6">
            <div className="shrink-0 space-y-5 rounded-2xl bg-[#162744] p-4 text-white shadow-sm">
              {menuGroups.map((group) => (
                <section key={group.group}>
                  <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                    {group.group}
                  </p>
                  <ul className="space-y-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive =
                        activePath === item.path ||
                        (item.path !== "/" && activePath.startsWith(`${item.path}/`));

                      return (
                        <li key={item.path}>
                          <button
                            type="button"
                            onClick={() => handleSelect(item.path)}
                            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                              isActive
                                ? "bg-[#2C446D] text-white"
                                : "text-slate-100 hover:bg-white/5"
                            }`}
                          >
                            <Icon
                              className="h-4 w-4 shrink-0 text-slate-300"
                              strokeWidth={1.8}
                            />
                            <span className="text-xs">{item.label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>

            <button
              type="button"
              onClick={onCloseMobile}
              className="mt-auto w-full shrink-0 rounded-xl border border-slate-200 bg-white py-3 text-xs font-semibold text-[#11203B] shadow-2xs transition-colors hover:bg-slate-50"
            >
              Close Navigation
            </button>
          </div>
        </div>
      )}
    </>
  );
}
