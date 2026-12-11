import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest, clearSession, getToken, saveSession } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("photoSharingUser")) || null;
    } catch (_error) {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) return;
    apiRequest("/admin/me")
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch(() => {
        clearSession();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(login_name, password) {
    const result = await apiRequest("/admin/login", {
      method: "POST",
      body: { login_name, password },
    });
    saveSession(result.token, result.user);
    setUser(result.user);
    return result.user;
  }

  async function logout() {
    try {
      if (getToken()) await apiRequest("/admin/logout", { method: "POST", body: {} });
    } catch (_error) {
      // Clear the browser session even if the API token has already expired.
    } finally {
      clearSession();
      setUser(null);
    }
  }

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider.");
  return value;
}
