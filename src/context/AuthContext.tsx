"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { getToken, setToken, clearToken, apiFetch } from "@/lib/fetcher";
import { useRouter } from "next/navigation";

interface AuthCtx {
  loggedIn: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    setLoggedIn(!!getToken());
    setLoading(false);
  }, []);

  async function login(email: string, password: string) {
    const res = await apiFetch<{ token: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setToken(res.token);
    setLoggedIn(true);
    router.push("/dashboard");
  }

  async function register(email: string, password: string) {
    const res = await apiFetch<{ token: string }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setToken(res.token);
    setLoggedIn(true);
    router.push("/dashboard");
  }

  function logout() {
    clearToken();
    setLoggedIn(false);
    router.push("/");
  }

  return (
    <AuthContext.Provider value={{ loggedIn, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
