/**
 * AuthContext.tsx
 * Raksha Shield – Authentication State Management
 *
 * Features:
 * - JWT access + refresh token management
 * - Remember Me (persists to localStorage vs sessionStorage)
 * - Auto token refresh 60s before expiry
 * - Inactivity auto-logout after 30 minutes
 * - Role-based helpers
 */

import React, {
  createContext, useContext, useEffect,
  useRef, useState, useCallback
} from "react";
import { refreshAccessToken, logoutUser } from "@/services/authService";

// ─── Types ────────────────────────────────────────────────────────────────────

export type UserRole = "Citizen" | "Police" | "Admin";

export interface UserSession {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  is_verified: boolean;
  avatar_url?: string;
}

interface AuthState {
  user: UserSession | null;
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  isAuthenticated: boolean;
}

interface AuthContextType extends AuthState {
  login: (
    accessToken: string,
    refreshToken: string,
    user: UserSession,
    rememberMe?: boolean
  ) => void;
  logout: (silent?: boolean) => Promise<void>;
  updateUser: (updates: Partial<UserSession>) => void;
  hasRole: (...roles: UserRole[]) => boolean;
  isPoliceOrAdmin: boolean;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEYS = {
  ACCESS_TOKEN: "rs_access_token",
  REFRESH_TOKEN: "rs_refresh_token",
  USER: "rs_user",
  REMEMBER_ME: "rs_remember_me",
  TOKEN_EXPIRY: "rs_token_expiry",
} as const;

const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const REFRESH_BUFFER_MS = 60 * 1000; // Refresh 60s before expiry

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Storage Helpers ──────────────────────────────────────────────────────────

function getStorage(rememberMe: boolean): Storage {
  return rememberMe ? localStorage : sessionStorage;
}

function readFromStorage(): Partial<AuthState> & { rememberMe: boolean } {
  // Check both storages — localStorage for remembered sessions
  for (const storage of [localStorage, sessionStorage]) {
    const token = storage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    const user = storage.getItem(STORAGE_KEYS.USER);
    const refreshToken = storage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    if (token && user) {
      try {
        return {
          accessToken: token,
          refreshToken,
          user: JSON.parse(user),
          rememberMe: storage === localStorage,
        };
      } catch {
        storage.clear();
      }
    }
  }
  return { rememberMe: false };
}

function writeToStorage(
  accessToken: string,
  refreshToken: string,
  user: UserSession,
  rememberMe: boolean,
  expiresIn: number
) {
  const storage = getStorage(rememberMe);
  storage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
  storage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  storage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  storage.setItem(STORAGE_KEYS.REMEMBER_ME, String(rememberMe));
  storage.setItem(
    STORAGE_KEYS.TOKEN_EXPIRY,
    String(Date.now() + expiresIn * 1000)
  );
  
  // Write specific distinct keys to localStorage
  localStorage.setItem("rs_role", user.role);
  localStorage.setItem("rs_name", user.name);
  localStorage.setItem("rs_email", user.email);
}

function clearStorage() {
  [localStorage, sessionStorage].forEach((s) => {
    Object.values(STORAGE_KEYS).forEach((key) => s.removeItem(key));
  });
  localStorage.removeItem("rs_role");
  localStorage.removeItem("rs_name");
  localStorage.removeItem("rs_email");
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    accessToken: null,
    refreshToken: null,
    loading: true,
    isAuthenticated: false,
  });

  const inactivityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rememberMeRef = useRef(false);

  // ── Initialize from storage ──────────────────────────────────────────────
  useEffect(() => {
    const { accessToken, refreshToken, user, rememberMe } = readFromStorage();
    if (accessToken && user) {
      rememberMeRef.current = rememberMe;
      setState({
        user,
        accessToken,
        refreshToken: refreshToken ?? null,
        loading: false,
        isAuthenticated: true,
      });
      if (refreshToken) scheduleTokenRefresh(refreshToken);
      resetInactivityTimer();
    } else {
      setState((s) => ({ ...s, loading: false }));
    }
  }, []);

  // ── Auto-logout on inactivity ────────────────────────────────────────────
  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    inactivityTimer.current = setTimeout(() => {
      logout(true); // silent logout
    }, INACTIVITY_TIMEOUT_MS);
  }, []);

  // Re-arm the inactivity timer on user interaction
  useEffect(() => {
    const events = ["mousemove", "keydown", "click", "touchstart", "scroll"];
    events.forEach((ev) =>
      window.addEventListener(ev, resetInactivityTimer, { passive: true })
    );
    return () =>
      events.forEach((ev) =>
        window.removeEventListener(ev, resetInactivityTimer)
      );
  }, [resetInactivityTimer]);

  // ── Proactive token refresh ──────────────────────────────────────────────
  const scheduleTokenRefresh = useCallback((currentRefreshToken: string) => {
    const expiry = Number(
      (localStorage.getItem(STORAGE_KEYS.TOKEN_EXPIRY) ||
        sessionStorage.getItem(STORAGE_KEYS.TOKEN_EXPIRY)) ?? 0
    );
    const delay = expiry - Date.now() - REFRESH_BUFFER_MS;

    if (refreshTimer.current) clearTimeout(refreshTimer.current);
    if (delay <= 0) {
      doRefresh(currentRefreshToken);
      return;
    }

    refreshTimer.current = setTimeout(() => {
      doRefresh(currentRefreshToken);
    }, delay);
  }, []);

  const doRefresh = useCallback(
    async (currentRefreshToken: string) => {
      try {
        const res = await refreshAccessToken({
          refresh_token: currentRefreshToken,
        });
        const storage = getStorage(rememberMeRef.current);
        storage.setItem(STORAGE_KEYS.ACCESS_TOKEN, res.access_token);
        storage.setItem(
          STORAGE_KEYS.TOKEN_EXPIRY,
          String(Date.now() + res.expires_in * 1000)
        );
        setState((prev) => ({ ...prev, accessToken: res.access_token }));
        scheduleTokenRefresh(currentRefreshToken);
      } catch {
        logout(true);
      }
    },
    [scheduleTokenRefresh]
  );

  // ── Public API ───────────────────────────────────────────────────────────
  const login = useCallback(
    (
      accessToken: string,
      refreshToken: string,
      user: UserSession,
      rememberMe = false
    ) => {
      rememberMeRef.current = rememberMe;
      // Default expiry 30 minutes (backend will tell real value; use 1800s as safe default)
      writeToStorage(accessToken, refreshToken, user, rememberMe, 1800);
      setState({
        user,
        accessToken,
        refreshToken,
        loading: false,
        isAuthenticated: true,
      });
      scheduleTokenRefresh(refreshToken);
      resetInactivityTimer();
    },
    [scheduleTokenRefresh, resetInactivityTimer]
  );

  const logout = useCallback(
    async (silent = false) => {
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);

      if (!silent) {
        try {
          await logoutUser();
        } catch {
          // Proceed even if server logout fails
        }
      }

      clearStorage();
      setState({
        user: null,
        accessToken: null,
        refreshToken: null,
        loading: false,
        isAuthenticated: false,
      });

      window.location.href = "/login";
    },
    []
  );

  const updateUser = useCallback((updates: Partial<UserSession>) => {
    setState((prev) => {
      if (!prev.user) return prev;
      const updated = { ...prev.user, ...updates };
      const storage = getStorage(rememberMeRef.current);
      storage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
      return { ...prev, user: updated };
    });
  }, []);

  const hasRole = useCallback(
    (...roles: UserRole[]) => {
      return !!state.user && roles.includes(state.user.role);
    },
    [state.user]
  );

  const value: AuthContextType = {
    ...state,
    login,
    logout,
    updateUser,
    hasRole,
    isPoliceOrAdmin: state.user?.role === "Police" || state.user?.role === "Admin",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};
