import React, { createContext, useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { STORAGE_KEYS } from '../utils/constants';
import type { AuthRequest, RegisterRequest, UserDto } from '../types';

export interface AuthContextValue {
  token: string | null;
  user: UserDto | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isCustomer: boolean;
  login: (credentials: AuthRequest) => Promise<UserDto>;
  register: (payload: RegisterRequest) => Promise<UserDto>;
  logout: () => void;
  updateUserState: (updatedUser: UserDto) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(STORAGE_KEYS.TOKEN));
  const [user, setUser] = useState<UserDto | null>(() => {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    try {
      return raw ? (JSON.parse(raw) as UserDto) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState<boolean>(Boolean(localStorage.getItem(STORAGE_KEYS.TOKEN)));

  const persistSession = useCallback((nextToken: string, nextUser: UserDto) => {
    localStorage.setItem(STORAGE_KEYS.TOKEN, nextToken);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let mounted = true;
    authService
      .getMe()
      .then((me) => {
        if (mounted) {
          setUser(me);
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(me));
        }
      })
      .catch(() => {
        if (mounted) logout();
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [token, logout]);

  const login = async (credentials: AuthRequest): Promise<UserDto> => {
    const data = await authService.login(credentials);
    persistSession(data.token, data.user);
    return data.user;
  };

  const register = async (payload: RegisterRequest): Promise<UserDto> => {
    const data = await authService.register(payload);
    persistSession(data.token, data.user);
    return data.user;
  };

  const updateUserState = (updatedUser: UserDto) => {
    setUser(updatedUser);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
  };

  const value: AuthContextValue = {
    token,
    user,
    loading,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role === 'ADMIN',
    isCustomer: user?.role === 'CUSTOMER',
    login,
    register,
    logout,
    updateUserState,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
