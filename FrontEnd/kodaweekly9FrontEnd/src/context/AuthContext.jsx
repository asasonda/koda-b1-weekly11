import { createContext, useContext, useState } from "react";
import { login as loginApi, me as meApi } from "../api/authApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  async function login(credentials) {
    const tokenResponse = await loginApi(credentials);
    const accessToken = tokenResponse.accessToken;
    const userResponse = await meApi(accessToken);

    setToken(accessToken);
    setUser(userResponse);

    return userResponse;
  }

  function logout(){
    setToken(null);
    setUser(null);
  }

  const value = {
    token,
    user,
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

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
