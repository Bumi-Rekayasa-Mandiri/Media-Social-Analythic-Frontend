import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export interface User {
  userId?: string;
  name: string;
  email: string;
  role: "admin" | "marketing" | string;
  avatarUrl?: string;
}

interface LoginResult {
  success: boolean;
  message?: string;
}

interface AuthContextValue {
  user: User | null;
  role: string | null;
  isAdmin: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;
  getAccessToken: () => string | null;
  loginWithGoogle: (credential: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
  authFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

const rawApiUrl = import.meta.env.VITE_API_URL;
if (!rawApiUrl) {
  throw new Error("VITE_API_URL wajib diisi di file .env");
}
export const API_URL: string = rawApiUrl;

let inMemoryAccessToken: string | null = null;

export const getStoredAccessToken = (): string | null => inMemoryAccessToken;

const AuthContext = createContext<AuthContextValue>({
  user: null,
  role: null,
  isAdmin: false,
  isAuthenticated: false,
  isLoading: true,
  getAccessToken: () => null,
  loginWithGoogle: async () => ({ success: false }),
  logout: async () => {},
  authFetch: fetch,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshSession = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.accessToken && data.user) {
          inMemoryAccessToken = data.accessToken;
          setUser(data.user);
          return true;
        }
      }
      inMemoryAccessToken = null;
      setUser(null);
      return false;
    } catch {
      inMemoryAccessToken = null;
      setUser(null);
      return false;
    }
  }, []);

  useEffect(() => {
    refreshSession().finally(() => {
      setIsLoading(false);
    });
  }, [refreshSession]);

  const authFetch = useCallback(
    async (input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> => {
      const headers = new Headers(init.headers || {});
      if (inMemoryAccessToken) {
        headers.set("Authorization", `Bearer ${inMemoryAccessToken}`);
      }

      const config: RequestInit = {
        ...init,
        headers,
        credentials: "include",
      };

      let response = await fetch(input, config);

      if (response.status === 401) {
        const refreshed = await refreshSession();
        if (refreshed && inMemoryAccessToken) {
          headers.set("Authorization", `Bearer ${inMemoryAccessToken}`);
          response = await fetch(input, { ...init, headers, credentials: "include" });
        }
      }

      return response;
    },
    [refreshSession]
  );

  const loginWithGoogle = async (credential: string): Promise<LoginResult> => {
    try {
      const res = await fetch(`${API_URL}/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ idToken: credential }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.accessToken && data.user) {
        inMemoryAccessToken = data.accessToken;
        setUser(data.user);
        return { success: true };
      }
      return {
        success: false,
        message: data.message || "Gagal masuk menggunakan akun Google.",
      };
    } catch {
      return {
        success: false,
        message: "Gagal terhubung ke server autentikasi.",
      };
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
    } finally {
      inMemoryAccessToken = null;
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isAdmin: user?.role === "admin",
        isAuthenticated: !!user,
        isLoading,
        getAccessToken: () => inMemoryAccessToken,
        loginWithGoogle,
        logout,
        authFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
