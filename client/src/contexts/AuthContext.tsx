import React, { createContext, useContext, useState, useEffect } from 'react';
import type { AuthState } from '../types';
import * as authService from '../services/authService';
import toast from 'react-hot-toast';

interface AuthContextType extends AuthState {
  login: (email: string, pass: string) => Promise<void>;
  logout: () => void;
  register: (data: any) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: localStorage.getItem('chillnet_token') || localStorage.getItem('coldora_token'),
    isAuthenticated: !!(localStorage.getItem('chillnet_token') || localStorage.getItem('coldora_token')),
    isLoading: true
  });

  useEffect(() => {
    const userStr = localStorage.getItem('chillnet_user') || localStorage.getItem('coldora_user');
    if (!userStr || !state.token) {
      setState(s => ({ ...s, isLoading: false }));
      return;
    }

    authService.getProfile().then(res => {
      const user = res.data;
      localStorage.setItem('chillnet_user', JSON.stringify(user));
      setState(s => ({ ...s, user, isLoading: false }));
    }).catch(() => {
      localStorage.removeItem('chillnet_token');
      localStorage.removeItem('chillnet_user');
      setState({ user: null, token: null, isAuthenticated: false, isLoading: false });
    });
  }, []);

  const login = async (email: string, pass: string) => {
    const res = await authService.login(email, pass);
    if (res.success && res.token && res.user) {
      localStorage.setItem('chillnet_token', res.token);
      localStorage.setItem('chillnet_user', JSON.stringify(res.user));
      setState({ user: res.user, token: res.token, isAuthenticated: true, isLoading: false });
      toast.success('Logged in successfully');
      return;
    }
    throw new Error(res.message || 'Unable to sign in');
  };

  const register = async (data: any) => {
    const res = await authService.register(data);
    if (res.success && res.token && res.user) {
      localStorage.setItem('chillnet_token', res.token);
      localStorage.setItem('chillnet_user', JSON.stringify(res.user));
      setState({ user: res.user, token: res.token, isAuthenticated: true, isLoading: false });
      toast.success('Registration successful. Welcome to CHILLNET.');
      return;
    }
    throw new Error(res.message || 'Unable to register');
  };

  const logout = () => {
    localStorage.removeItem('chillnet_token');
    localStorage.removeItem('chillnet_user');
    localStorage.removeItem('coldora_token');
    localStorage.removeItem('coldora_user');
    setState({ user: null, token: null, isAuthenticated: false, isLoading: false });
    window.location.href = '/login';
  };

  const refreshProfile = async () => {
    const res = await authService.getProfile();
    if (res.success && res.data) {
      localStorage.setItem('chillnet_user', JSON.stringify(res.data));
      setState(s => ({ ...s, user: res.data }));
    }
  };

  return <AuthContext.Provider value={{ ...state, login, logout, register, refreshProfile }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
