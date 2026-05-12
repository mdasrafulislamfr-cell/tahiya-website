import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import api from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("login"); // "login" | "signup"
  const exchanging = useRef(false);

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get("/auth/me");
      setUser(data);
    } catch (e) {
      setUser(null);
    }
  }, []);

  // On mount: handle Google session_id callback OR fetch existing session
  useEffect(() => {
    const hash = window.location.hash || "";
    if (hash.includes("session_id=") && !exchanging.current) {
      exchanging.current = true;
      const match = hash.match(/session_id=([^&]+)/);
      const sessionId = match ? decodeURIComponent(match[1]) : "";
      // Clean the hash immediately
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      api
        .post("/auth/google/exchange", { session_id: sessionId })
        .then(({ data }) => setUser(data))
        .catch(() => setUser(null))
        .finally(() => setLoading(false));
      return;
    }
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const openLogin = useCallback(() => {
    setModalMode("login");
    setModalOpen(true);
  }, []);
  const openSignup = useCallback(() => {
    setModalMode("signup");
    setModalOpen(true);
  }, []);
  const closeModal = useCallback(() => setModalOpen(false), []);

  const loginEmail = useCallback(async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    setUser(data);
    return data;
  }, []);

  const signupEmail = useCallback(async ({ email, name, password, phone }) => {
    const { data } = await api.post("/auth/signup", { email, name, password, phone });
    setUser(data);
    return data;
  }, []);

  const startGoogleLogin = useCallback(() => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + "/";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch (e) { /* ignore */ }
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAdmin: user?.role === "admin",
      isAuthenticated: !!user,
      modalOpen,
      modalMode,
      openLogin,
      openSignup,
      closeModal,
      loginEmail,
      signupEmail,
      startGoogleLogin,
      logout,
      refresh,
    }),
    [user, loading, modalOpen, modalMode, openLogin, openSignup, closeModal, loginEmail, signupEmail, startGoogleLogin, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
