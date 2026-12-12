import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { apiRequest, setAccessToken } from '../services/api';
import type { UserProfile } from '../types/vanta';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  logoutNotice: string | null;
  clearLogoutNotice: () => void;
  login: (payload: { email: string; password: string; remember: boolean }) => Promise<UserProfile>;
  signup: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
  }) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<UserProfile | null>;
  setUserProfile: (user: UserProfile | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [logoutNotice, setLogoutNotice] = useState<string | null>(null);

  const refreshSession = useCallback(async (): Promise<UserProfile | null> => {
    try {
      const data = await apiRequest<{ accessToken: string; user: UserProfile }>(
        '/api/auth/refresh',
        {
          method: 'POST',
          skipAuthRefresh: true,
        }
      );
      setAccessToken(data.accessToken);
      setUser(data.user);
      return data.user;
    } catch {
      setAccessToken(null);
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await refreshSession();
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refreshSession]);

  const login = useCallback(
    async (payload: { email: string; password: string; remember: boolean }) => {
      const data = await apiRequest<{ accessToken: string; user: UserProfile }>(
        '/api/auth/login',
        {
          method: 'POST',
          body: JSON.stringify(payload),
          skipAuthRefresh: true,
        }
      );
      setAccessToken(data.accessToken);
      setUser(data.user);
      setLogoutNotice(null);
      return data.user;
    },
    []
  );

  const signup = useCallback(
    async (payload: {
      name: string;
      email: string;
      phone: string;
      password: string;
      confirmPassword: string;
    }) => {
      const data = await apiRequest<{ accessToken: string; user: UserProfile }>(
        '/api/auth/signup',
        {
          method: 'POST',
          body: JSON.stringify(payload),
          skipAuthRefresh: true,
        }
      );
      setAccessToken(data.accessToken);
      setUser(data.user);
      setLogoutNotice(null);
      return data.user;
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', {
        method: 'POST',
        skipAuthRefresh: true,
      });
    } finally {
      setAccessToken(null);
      setUser(null);
      setLogoutNotice('You have been signed out of your VANTA R client session.');
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        logoutNotice,
        clearLogoutNotice: () => setLogoutNotice(null),
        login,
        signup,
        logout,
        refreshSession,
        setUserProfile: setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
