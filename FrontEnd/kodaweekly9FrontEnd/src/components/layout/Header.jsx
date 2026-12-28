import React from "react";
import { Bell, ChevronDown, Headphones, Menu, X } from "lucide-react";

export function Header({
  breadcrumbs = [],
  userInitial = "M",
  hasUnreadNotification = false,
  unreadCount = 0,
  isMobileMenuOpen = false,
  onToggleMobileMenu,
  onNotificationClick,
  onProfileClick,
}) {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:h-16 lg:px-8 max-lg:border-white/10 max-lg:bg-[#11203B] max-lg:text-white">
      <div className="flex items-center gap-2.5 lg:gap-3">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/10 lg:hidden"
          aria-label={isMobileMenuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </button>

        <div className="flex items-center gap-2 lg:hidden">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#2563EB]">
            <Headphones className="h-4 w-4 text-white" />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-white">
            KodaDesk
          </span>
        </div>

        <nav
          aria-label="Breadcrumb"
          className="hidden items-center gap-2 text-[13px] lg:flex"
        >
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1;
            return (
              <React.Fragment key={`${crumb.label}-${index}`}>
                {index > 0 && <span className="text-slate-300">/</span>}
                {isLast ? (
                  <span className="font-medium text-slate-900">
                    {crumb.label}
                  </span>
                ) : (
                  <span className="text-slate-500">{crumb.label}</span>
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2 lg:gap-3">
        <button
          type="button"
          onClick={onNotificationClick}
          className="relative flex h-8 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-slate-600 transition-colors hover:bg-slate-50 lg:h-9 max-lg:border-white/15 max-lg:bg-transparent max-lg:text-white max-lg:hover:bg-white/10"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 ? (
            <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          ) : (
            hasUnreadNotification && (
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-blue-500" />
            )
          )}
        </button>

        <button
          type="button"
          onClick={onProfileClick}
          className="flex items-center gap-1.5 rounded-lg p-1 transition-colors hover:bg-slate-50 max-lg:p-0 max-lg:hover:bg-transparent"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8EEF8] text-xs font-semibold text-[#11203B]">
            {userInitial}
          </div>
          <ChevronDown className="hidden h-4 w-4 text-slate-400 lg:block" />
        </button>
      </div>
    </header>
  );
}
