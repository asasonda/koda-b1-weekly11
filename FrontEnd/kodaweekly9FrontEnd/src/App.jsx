import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { RegisterPage } from "./pages/auth/RegisterPage";
import LoginPage from "./pages/auth/LoginPage";
import { AuthLayout } from "./layouts/AuthLayout";
import { AuthProvider } from "./context/AuthContext";
import GuestOnly from "./components/auth/GuestOnly";
import RoleGuard from "./components/auth/RoleGuard";
import AdminDashboard from "./pages/admin/AdminDashboard";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* <Route path="/register/complete" element={<RegisterCompletePage />} /> */}

          <Route element={<GuestOnly />}>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>
          </Route>

          <Route element={<RoleGuard allowedRoles={["ADMIN"]} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
          </Route>

          <Route
            path="/unauthorized"
            element={<h1>403 - Unauthorized</h1>}
          />

          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
