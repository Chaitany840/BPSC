import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, checkBackendHealth } from '@/services/api';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  targetExam: string;
  preferredLanguage: 'en' | 'hi';
  dailyTarget: number;
  streakDays: number;
  totalStudySeconds: number;
  createdAt?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  apiOnline: boolean | null;
  refreshBackendStatus: () => Promise<boolean>;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    targetExam?: string;
    preferredLanguage?: 'en' | 'hi';
  }) => Promise<AuthUser>;
  logout: () => Promise<void>;
  updateProfile: (payload: Partial<Pick<AuthUser, 'name' | 'targetExam' | 'preferredLanguage' | 'dailyTarget'>>) => Promise<AuthUser>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  const refreshBackendStatus = useCallback(async () => {
    const ok = await checkBackendHealth();
    setApiOnline(ok);
    return ok;
  }, []);

  useEffect(() => {
    let active = true;
    const boot = async () => {
      const ok = await checkBackendHealth();
      if (!active) return;
      setApiOnline(ok);
      if (ok) {
        try {
          const res = await api.get('/auth/me');
          if (active && res.data?.user) {
            setUser(res.data.user);
          }
        } catch {
          if (active) setUser(null);
        }
      }
      if (active) setLoading(false);
    };
    boot();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    setUser(res.data.user);
    setApiOnline(true);
    return res.data.user as AuthUser;
  }, []);

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      targetExam?: string;
      preferredLanguage?: 'en' | 'hi';
    }) => {
      const res = await api.post('/auth/register', payload);
      setUser(res.data.user);
      setApiOnline(true);
      return res.data.user as AuthUser;
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // clear local state regardless
    }
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (
      payload: Partial<
        Pick<AuthUser, 'name' | 'targetExam' | 'preferredLanguage' | 'dailyTarget'>
      >
    ) => {
      const res = await api.patch('/auth/profile', payload);
      setUser(res.data.user);
      return res.data.user as AuthUser;
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        apiOnline,
        refreshBackendStatus,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
