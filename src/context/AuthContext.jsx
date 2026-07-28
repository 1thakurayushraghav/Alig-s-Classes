import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api, { setAccessToken, registerLogoutHandler } from "../api/axiosClient.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      /* ignore — clear local state regardless */
    }
    setAccessToken(null);
    setUser(null);
  }, []);

  // Silent refresh on first load lets a page reload keep the session alive
  // via the httpOnly refresh cookie, without ever touching localStorage.
  useEffect(() => {
    registerLogoutHandler(() => setUser(null));

    (async () => {
      try {
        const { data } = await api.post("/auth/refresh");
        setAccessToken(data.accessToken);
        const me = await api.get("/auth/me");
        setUser(me.data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (loginId, password) => {
    const { data } = await api.post("/auth/login", { loginId, password });
    setAccessToken(data.accessToken);
    setUser(data.user);
    return data.user;
  };

  const refreshUser = async () => {
    const { data } = await api.get("/auth/me");
    setUser(data.user);
    return data.user;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
