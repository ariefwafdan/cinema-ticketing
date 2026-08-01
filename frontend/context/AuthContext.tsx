"use client";

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import Cookies from "js-cookie";
import api from "@/lib/api";
import { useRouter } from "next/navigation";

type User = {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (token: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchProfile = useCallback(async () => {
    try {
      const res = await api.get("/api/auth/me");
      setUser(res.data);
      return res.data;
    } catch {
      setUser(null);
      Cookies.remove("token");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = Cookies.get("token");
    if (token) {
      void fetchProfile();
    } else {
      setLoading(false);
    }
  }, [fetchProfile]);
  
  async function login(token: string) {
    Cookies.set("token", token, { expires: 7 });
    const profile = await fetchProfile();

    if (profile?.role === "ADMIN") {
      router.push("/admin");
    } else {
      router.push("/home");
    }
  }

  function logout() {
    Cookies.remove("token");
    setUser(null);
    router.push("/login");
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}