import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

export const AuthContext = createContext(null);

const USER_KEY = "user";
const TOKEN_KEY = "token";
const ROLE_KEY = "activeRole";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [activeRole, setActiveRole] = useState(null);
  const [loading, setLoading] = useState(true);

  /* =========================
     Bootstrap auth on refresh
  ========================= */
  useEffect(() => {
    const bootstrapAuth = async () => {
      try {
        const storedUser = localStorage.getItem(USER_KEY);
        const storedToken = localStorage.getItem(TOKEN_KEY);
        const storedRole = localStorage.getItem(ROLE_KEY);

        if (!storedUser || !storedToken) {
          clearAuth();
          return;
        }

        const parsedUser = JSON.parse(storedUser);

        if (
          !parsedUser ||
          typeof parsedUser !== "object" ||
          !parsedUser.id ||
          !Array.isArray(parsedUser.roles)
        ) {
          throw new Error("Corrupted auth storage");
        }

        // 🔐 Validate session with backend
        const profile = await api.get("/user/me");

        if (!profile.data?.success) {
          throw new Error("Invalid session");
        }

        const freshUser = normalizeUser(profile.data.data);

        setUser(freshUser);
        localStorage.setItem(USER_KEY, JSON.stringify(freshUser));

        // Restore role
        if (freshUser.roles.includes("ADMIN")) {
          setActiveRole("ADMIN");
          localStorage.setItem(ROLE_KEY, "ADMIN");
        } else if (storedRole && freshUser.roles.includes(storedRole)) {
          setActiveRole(storedRole);
        } else {
          setActiveRole(null);
          localStorage.removeItem(ROLE_KEY);
        }
      } catch (error) {
        console.warn("Session expired, clearing auth");
        clearAuth();
      } finally {
        setLoading(false);
      }
    };

    bootstrapAuth();
  }, []);

  /* =========================
     Persist user updates
  ========================= */
  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  }, [user]);

  /* =========================
     Normalize backend user
  ========================= */
  const normalizeUser = (u) => ({
    id: u._id || u.id,
    email: u.email || null,
    phone: u.phone || null,
    roles: Array.isArray(u.roles) ? u.roles : ["USER"],
  });

  /* =========================
     Clear auth
  ========================= */
  const clearAuth = () => {
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ROLE_KEY);
    setUser(null);
    setActiveRole(null);
  };

  /* =========================
     Login
  ========================= */
  const login = (userData, jwtToken) => {
    const cleanUser = normalizeUser(userData);

    localStorage.setItem(USER_KEY, JSON.stringify(cleanUser));
    localStorage.setItem(TOKEN_KEY, jwtToken);

    setUser(cleanUser);

    if (cleanUser.roles.includes("ADMIN")) {
      setActiveRole("ADMIN");
      localStorage.setItem(ROLE_KEY, "ADMIN");
    } else {
      setActiveRole(null);
      localStorage.removeItem(ROLE_KEY);
    }
  };

  /* =========================
     Logout
  ========================= */
  const logout = () => {
    clearAuth();
    window.location.replace("/login");
  };

  /* =========================
     Switch role
  ========================= */
  const updateActiveRole = (role) => {
    if (!user?.roles?.includes(role)) return;
    if (user.roles.includes("ADMIN")) return;

    setActiveRole(role);
    localStorage.setItem(ROLE_KEY, role);
  };

  /* =========================
     Auth state
  ========================= */
  const isAuthenticated = !!localStorage.getItem(TOKEN_KEY);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        activeRole,
        setActiveRole: updateActiveRole,
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
