"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

export const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/api$/, "") || "http://localhost:3000";

interface User {
  userId: string;
  name: string;
  email: string;
  apiKey?: string;
  apiSecret?: string;
  bankCode?: string;
  bankName?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (apiKey: string, apiSecret: string) => Promise<void>;
  onboard: (name: string, email: string) => Promise<{ apiKey: string; apiSecret: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("hexbank-token");
    const storedUser = localStorage.getItem("hexbank-user");

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }

    setIsLoading(false);
  }, []);

  const login = useCallback(async (apiKey: string, apiSecret: string) => {
    const response = await fetch(`${API_BASE}/api/auth/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKey, apiSecret }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Login failed");
    }

    const { token: jwtToken, userId } = result.data;

    const userData: User = {
      userId,
      name: result.data.fintech?.name || "Unknown",
      email: result.data.fintech?.email || "unknown@email.com",
      apiKey,
      apiSecret,
      bankCode: result.data.fintech?.bankCode,
      bankName: result.data.fintech?.bankName,
    };

    setToken(jwtToken);
    setUser(userData);
    localStorage.setItem("hexbank-token", jwtToken);
    localStorage.setItem("hexbank-user", JSON.stringify(userData));
  }, []);

  const onboard = useCallback(async (name: string, email: string) => {
    const response = await fetch(`${API_BASE}/api/auth/onboard`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Onboarding failed");
    }

    return {
      apiKey: result.data.apiKey,
      apiSecret: result.data.apiSecret,
    };
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("hexbank-token");
    localStorage.removeItem("hexbank-user");
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, login, onboard, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
