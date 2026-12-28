import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import GuestOnly from "./components/auth/GuestOnly";
import RoleGuard from "./components/auth/RoleGuard";
import { AuthLayout } from "./layouts/AuthLayout";
import LoginPage from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { RegistrationCompletePage } from "./pages/auth/RegistrationCompletePage";

import AdminDashboard from "./pages/admin/AdminDashboard";
import { UserManagementPage } from "./pages/admin/UserManagementPage";
import { UserDetailPage } from "./pages/admin/UserDetailPage";
import { SupportTeamsPage } from "./pages/admin/SupportTeamsPage";
import { SupportTeamDetailPage } from "./pages/admin/SupportTeamDetailPage";
import { CategoriesPage } from "./pages/admin/CategoriesPage";
import { AuditLogsPage } from "./pages/admin/AuditLogsPage";

import { SupervisorDashboard } from "./pages/supervisor/SupervisorDashboard";
import { TeamTicketsPage } from "./pages/supervisor/TeamTicketsPage";
import { ApprovalRequestsPage } from "./pages/supervisor/ApprovalRequestsPage";
import { ApprovalDetailPage } from "./pages/supervisor/ApprovalDetailPage";

import { AgentDashboard } from "./pages/agent/AgentDashboard";
import { AssignedTicketsPage } from "./pages/agent/AssignedTicketsPage";

import { RequesterDashboard } from "./pages/requester/RequesterDashboard";
import { MyTicketsPage } from "./pages/requester/MyTicketsPage";
import { CreateTicketPage } from "./pages/requester/CreateTicketPage";

import { TicketDetailPage } from "./pages/tickets/TicketDetailPage";
import { NotificationsPage } from "./pages/shared/NotificationsPage";
import { ProfilePage } from "./pages/shared/ProfilePage";
import { ReportsPage } from "./pages/shared/ReportsPage";
import {
  AccessDeniedPage,
  NotFoundPage,
  SessionExpiredPage,
} from "./pages/shared/ErrorStatePage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/register/complete" element={<RegistrationCompletePage />} />
          <Route path="/session-expired" element={<SessionExpiredPage />} />

          <Route element={<GuestOnly />}>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>
          </Route>

          <Route element={<RoleGuard allowedRoles={["ADMIN"]} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<UserManagementPage />} />
            <Route path="/admin/users/:id" element={<UserDetailPage />} />
            <Route path="/admin/teams" element={<SupportTeamsPage />} />
            <Route path="/admin/teams/:id" element={<SupportTeamDetailPage />} />
            <Route path="/admin/categories" element={<CategoriesPage />} />
            <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
            <Route path="/admin/reports" element={<ReportsPage role="admin" />} />
            <Route path="/admin/notifications" element={<NotificationsPage role="admin" />} />
            <Route path="/admin/profile" element={<ProfilePage role="admin" />} />
          </Route>

          <Route element={<RoleGuard allowedRoles={["SUPERVISOR"]} />}>
            <Route path="/supervisor/dashboard" element={<SupervisorDashboard />} />
            <Route path="/supervisor/tickets" element={<TeamTicketsPage />} />
            <Route path="/supervisor/tickets/:id" element={<TicketDetailPage role="supervisor" />} />
            <Route path="/supervisor/approvals" element={<ApprovalRequestsPage />} />
            <Route path="/supervisor/approvals/:id" element={<ApprovalDetailPage />} />
            <Route path="/supervisor/reports" element={<ReportsPage role="supervisor" />} />
            <Route path="/supervisor/notifications" element={<NotificationsPage role="supervisor" />} />
            <Route path="/supervisor/profile" element={<ProfilePage role="supervisor" />} />
          </Route>

          <Route element={<RoleGuard allowedRoles={["AGENT"]} />}>
            <Route path="/agent/dashboard" element={<AgentDashboard />} />
            <Route path="/agent/tickets" element={<AssignedTicketsPage />} />
            <Route path="/agent/tickets/:id" element={<TicketDetailPage role="agent" />} />
            <Route path="/agent/notifications" element={<NotificationsPage role="agent" />} />
            <Route path="/agent/profile" element={<ProfilePage role="agent" />} />
          </Route>

          <Route element={<RoleGuard allowedRoles={["REQUESTER"]} />}>
            <Route path="/dashboard" element={<RequesterDashboard />} />
            <Route path="/requester/dashboard" element={<RequesterDashboard />} />
            <Route path="/requester/tickets" element={<MyTicketsPage />} />
            <Route path="/requester/tickets/new" element={<CreateTicketPage />} />
            <Route path="/requester/tickets/:id" element={<TicketDetailPage role="requester" />} />
            <Route path="/requester/notifications" element={<NotificationsPage role="requester" />} />
            <Route path="/requester/profile" element={<ProfilePage role="requester" />} />
          </Route>

          <Route path="/unauthorized" element={<AccessDeniedPage />} />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
