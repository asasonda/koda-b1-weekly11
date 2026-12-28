import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { NAVIGATION_BY_ROLE } from "../../config/navigation";

const DEFAULT_USERS = {
  admin: { name: "Maya", roleLabel: "Administrator", initial: "M" },
  supervisor: { name: "Dimas", roleLabel: "Supervisor", initial: "D" },
  agent: { name: "Bayu", roleLabel: "Agent", initial: "B" },
  requester: { name: "Rani", roleLabel: "Requester", initial: "R" },
};

export function DashboardLayout({
  role = "admin",
  user,
  activePath,
  onNavigate,
  breadcrumbs = [],
  hasUnreadNotification = false,
  unreadCount = 0,
  onNotificationClick,
  onProfileClick,
  children,
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const menuGroups = NAVIGATION_BY_ROLE[role] || [];
  const currentPath = activePath ?? location.pathname;
  const resolvedUser = user || DEFAULT_USERS[role] || DEFAULT_USERS.admin;

  const handleNavigate = (path) => {
    if (onNavigate) onNavigate(path);
    else navigate(path);
  };

  const handleNotification = () => {
    if (onNotificationClick) onNotificationClick();
    else navigate(`/${role}/notifications`);
  };

  const handleProfile = () => {
    if (onProfileClick) onProfileClick();
    else navigate(`/${role}/profile`);
  };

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
        activePath={currentPath}
        onNavigate={handleNavigate}
        user={resolvedUser}
        onProfileClick={handleProfile}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="lg:pl-60">
        <Header
          breadcrumbs={breadcrumbs}
          userInitial={resolvedUser?.initial}
          hasUnreadNotification={hasUnreadNotification}
          unreadCount={unreadCount}
          isMobileMenuOpen={isMobileMenuOpen}
          onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
          onNotificationClick={handleNotification}
          onProfileClick={handleProfile}
        />

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
