import { createContext, useContext, useState, useEffect } from 'react';
import api, { setUnauthorizedHandler } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUnauthorizedHandler((status) => {
      if (status === 401 || status === 403) {
        // Re-verify session silently; clears stale auth state if session expired
        api.get('/auth/me/')
          .then((res) => {
            if (!res.data?.authenticated) setUser(null);
          })
          .catch(() => setUser(null));
      }
    });

    api.get('/auth/me/')
      .then((res) => {
        if (res.data.authenticated) setUser(res.data.user);
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    return () => setUnauthorizedHandler(null);
  }, []);

  const login = async (username, password) => {
    const res = await api.post('/auth/login/', { username, password });
    setUser(res.data.user);
    return res.data;
  };

  const register = async (data) => {
    const res = await api.post('/auth/register/', data);
    setUser(res.data.user);
    return res.data;
  };

  const logout = async () => {
    await api.post('/auth/logout/');
    setUser(null);
  };

  const updateProfile = async (data) => {
    const res = await api.patch('/auth/profile/', data);
    setUser(res.data.user);
    return res.data;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
