import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback
} from "react";
import { getMe, login as loginApi } from "../api/auth.api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /* =====================================================
     LOAD CURRENT USER (/auth/me)
  ===================================================== */
  const loadUser = useCallback(async () => {
    const token = localStorage.getItem("token");

    // No token → logged out
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await getMe();
      const data = res?.data?.data;

      if (!data) {
        throw new Error("Invalid /me response");
      }

      // ✅ Normalize user for frontend
      setUser({
        id: data.id,
        email: data.email,
        fullName: data.fullName,
        role: data.role,
        isActive: data.isActive,
        tenant_id: data.tenant_id || data.tenant?.id || null,
        tenant: data.tenant || null
      });
    } catch (error) {
      console.error("Auth load failed:", error);
      localStorage.removeItem("token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  /* =====================================================
     LOGIN
  ===================================================== */
  const login = async (credentials) => {
    setLoading(true);
    localStorage.removeItem("token");

    try {
      const res = await loginApi(credentials);
      const token = res?.data?.data?.token;

      if (!token) {
        throw new Error("Login failed: Token missing");
      }

      localStorage.setItem("token", token);
      await loadUser();
    } catch (error) {
      setUser(null);
      setLoading(false);
      throw error; // allow UI to show error message
    }
  };

  /* =====================================================
     LOGOUT
  ===================================================== */
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setLoading(false);
  };

  /* =====================================================
     INITIAL APP LOAD
  ===================================================== */
  useEffect(() => {
    loadUser();
  }, [loadUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAuthenticated: Boolean(user)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/* =====================================================
   HOOK
===================================================== */
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
};