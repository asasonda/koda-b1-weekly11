import {
  BrowserRouter,
  Routes,
  Route,
  
} from "react-router-dom";
import { RegisterPage } from "./pages/auth/RegisterPage";
import LoginPage from "./pages/auth/LoginPage";
import { AuthLayout } from "./layouts/AuthLayout";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* <Route path="/register/complete" element={<RegisterCompletePage />} /> */}
        
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
