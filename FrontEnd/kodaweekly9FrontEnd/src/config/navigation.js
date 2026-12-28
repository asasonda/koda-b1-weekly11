import {
  LayoutGrid,
  Users,
  Network,
  Layers,
  History,
  BarChart2,
  Bell,
  User,
  Ticket,
  CheckCircle,
  PlusCircle,
} from "lucide-react";

export const NAVIGATION_BY_ROLE = {
  admin: [
    {
      group: "WORKSPACE",
      items: [
        { label: "Dashboard", path: "/admin/dashboard", icon: LayoutGrid },
      ],
    },
    {
      group: "ADMINISTRATION",
      items: [
        { label: "User Management", path: "/admin/users", icon: Users },
        { label: "Support Teams", path: "/admin/teams", icon: Network },
        { label: "Categories", path: "/admin/categories", icon: Layers },
        { label: "Audit Logs", path: "/admin/audit-logs", icon: History },
        { label: "Reports", path: "/admin/reports", icon: BarChart2 },
      ],
    },
    {
      group: "ACCOUNT",
      items: [
        { label: "Notifications", path: "/admin/notifications", icon: Bell },
        { label: "My Profile", path: "/admin/profile", icon: User },
      ],
    },
  ],
  supervisor: [
    {
      group: "WORKSPACE",
      items: [
        { label: "Dashboard", path: "/supervisor/dashboard", icon: LayoutGrid },
        { label: "Team Tickets", path: "/supervisor/tickets", icon: Ticket },
        { label: "Approval Requests", path: "/supervisor/approvals", icon: CheckCircle },
        { label: "Reports", path: "/supervisor/reports", icon: BarChart2 },
      ],
    },
    {
      group: "ACCOUNT",
      items: [
        { label: "Notifications", path: "/supervisor/notifications", icon: Bell },
        { label: "My Profile", path: "/supervisor/profile", icon: User },
      ],
    },
  ],
  agent: [
    {
      group: "WORKSPACE",
      items: [
        { label: "Dashboard", path: "/agent/dashboard", icon: LayoutGrid },
        { label: "Assigned Tickets", path: "/agent/tickets", icon: Ticket },
      ],
    },
    {
      group: "ACCOUNT",
      items: [
        { label: "Notifications", path: "/agent/notifications", icon: Bell },
        { label: "My Profile", path: "/agent/profile", icon: User },
      ],
    },
  ],
  requester: [
    {
      group: "WORKSPACE",
      items: [
        { label: "Dashboard", path: "/requester/dashboard", icon: LayoutGrid },
        { label: "My Tickets", path: "/requester/tickets", icon: Ticket },
        { label: "Create Ticket", path: "/requester/tickets/new", icon: PlusCircle },
      ],
    },
    {
      group: "ACCOUNT",
      items: [
        { label: "Notifications", path: "/requester/notifications", icon: Bell },
        { label: "My Profile", path: "/requester/profile", icon: User },
      ],
    },
  ],
};
