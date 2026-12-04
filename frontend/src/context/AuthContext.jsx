import { createContext, useContext, useState, useEffect } from 'react';
import api, {
  clearAuthToken,
  getCachedAuthUser,
  setAuthToken,
  setUnauthorizedHandler,
} from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [initialCachedUser] = useState(() => getCachedAuthUser());
  const [user, setUser] = useState(initialCachedUser);
  // Instant 0ms hydration when a valid unexpired JWT is stored locally
  const [loading, setLoading] = useState(() => !initialCachedUser);

  useEffect(() => {
    setUnauthorizedHandler((status) => {
      if (status === 401 || status === 403) {
        api.get('/auth/me/')
          .then((res) => {
            if (!res.data?.authenticated) {
              clearAuthToken();
              setUser(null);
            }
          })
          .catch(() => {});
      }
    });

    api.get('/auth/me/')
      .then((res) => {
        if (res.data?.authenticated) {
          if (res.data.token) setAuthToken(res.data.token, res.data.user);
          setUser(res.data.user);
        } else {
          clearAuthToken();
          setUser(null);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    return () => setUnauthorizedHandler(null);
  }, []);

  const login = async (username, password) => {
    const res = await api.post('/auth/login/', { username, password });
    if (res.data?.token) setAuthToken(res.data.token, res.data.user);
    setUser(res.data.user);
    return res.data;
  };

  const register = async (data) => {
    const res = await api.post('/auth/register/', data);
    if (res.data?.token) setAuthToken(res.data.token, res.data.user);
    setUser(res.data.user);
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout/');
    } finally {
      clearAuthToken();
      setUser(null);
    }
  };

  const updateProfile = async (data) => {
    const res = await api.patch('/auth/profile/', data);
    setAuthToken(null, res.data.user);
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
