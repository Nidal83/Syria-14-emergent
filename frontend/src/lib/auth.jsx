import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { http } from './api';

const AuthCtx = createContext({ user: null, office: null, loading: true, refresh: () => {}, logout: () => {} });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [office, setOffice] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { data } = await http.get('/auth/me');
      setUser(data.user);
      setOffice(data.office || null);
    } catch {
      setUser(null);
      setOffice(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // CRITICAL: If returning from OAuth callback, skip the /me check.
    if (window.location.hash?.includes('session_id=')) {
      setLoading(false);
      return;
    }
    refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    try { await http.post('/auth/logout'); } catch {}
    localStorage.removeItem('session_token');
    setUser(null);
    setOffice(null);
  }, []);

  return <AuthCtx.Provider value={{ user, office, loading, refresh, logout, setUser, setOffice }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
