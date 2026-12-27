import {
  useState,
  useEffect,
} from "react";

import AuthContext from "./auth-context";
import { login as loginApi, me as meApi } from "../api/authApi";


export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => sessionStorage.getItem("accessToken")
  );

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const userResponse = await meApi(token);
        setUser(userResponse);
      } catch {
        sessionStorage.removeItem("accessToken");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  async function login(credentials) {
    const tokenResponse = await loginApi(credentials);
    const accessToken = tokenResponse.accessToken;
    const userResponse = await meApi(accessToken);

    sessionStorage.setItem("accessToken", accessToken);
    setToken(accessToken);
    setUser(userResponse);

    return userResponse;
  }

  function logout() {
    sessionStorage.removeItem("accessToken");
    setToken(null);
    setUser(null);
  }

  const value = {
    token,
    user,
    loading,
    isAuthenticated: Boolean(token && user),
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}