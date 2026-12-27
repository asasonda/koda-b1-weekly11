
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

const ROLE_DEFAULT_ROUTE = {
  ADMIN: "/admin/dashboard",
  SUPERVISOR: "/supervisor/dashboard",
  AGENT: "/agent/dashboard",
  REQUESTER: "/dashboard",
};

export default function GuestOnly() {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated) {
    const destination = user.roles
      ?.map((role) => ROLE_DEFAULT_ROUTE[role])
      .find(Boolean);

    return (
      <Navigate
        to={destination || "/unauthorized"}
        replace
      />
    );
  }

  return <Outlet />;
}
