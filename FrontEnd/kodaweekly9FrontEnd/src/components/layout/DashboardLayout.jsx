import { useEffect, useState } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { NAVIGATION_BY_ROLE } from "../../config/navigation";

export function DashboardLayout({
  role = "admin",
  user,
  activePath,
  onNavigate,
  breadcrumbs = [],
  hasUnreadNotification = false,
  onNotificationClick,
  onProfileClick,
  children,
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const menuGroups = NAVIGATION_BY_ROLE[role] || [];

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <Sidebar
        menuGroups={menuGroups}
        activePath={activePath}
        onNavigate={onNavigate}
        user={user}
        onProfileClick={onProfileClick}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="lg:pl-60">
        <Header
          breadcrumbs={breadcrumbs}
          userInitial={user?.initial}
          hasUnreadNotification={hasUnreadNotification}
          isMobileMenuOpen={isMobileMenuOpen}
          onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
          onNotificationClick={onNotificationClick}
          onProfileClick={onProfileClick}
        />

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}