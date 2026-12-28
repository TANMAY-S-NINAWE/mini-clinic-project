import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  authAPI,
  TOKEN_STORAGE_KEY,
  USE_MOCK_API,
  USER_STORAGE_KEY,
} from '../services/api.js';

export const AuthContext = createContext(null);

// const REGISTERED_USERS_KEY = 'carepulse_registered_patients';


export const getRoleDashboardPath = (role) => {
  switch (role) {
    case 'admin':
      return '/admin/dashboard';
    case 'doctor':
      return '/doctor/dashboard';
    case 'patient':
      return '/patient/dashboard';
    default:
      return '/login';
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const persistSession = useCallback((userObj, authToken, rememberMe = true) => {
    const primaryStorage = rememberMe ? localStorage : sessionStorage;
    const secondaryStorage = rememberMe ? sessionStorage : localStorage;

    secondaryStorage.removeItem(TOKEN_STORAGE_KEY);
    secondaryStorage.removeItem(USER_STORAGE_KEY);

    primaryStorage.setItem(TOKEN_STORAGE_KEY, authToken);
    primaryStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userObj));

    setToken(authToken);
    setUser(userObj);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const hydrate = async () => {
      const storedToken =
        localStorage.getItem(TOKEN_STORAGE_KEY) ||
        sessionStorage.getItem(TOKEN_STORAGE_KEY);
      const storedUserRaw =
        localStorage.getItem(USER_STORAGE_KEY) ||
        sessionStorage.getItem(USER_STORAGE_KEY);

      if (!storedToken || !storedUserRaw) {
        setAuthLoading(false);
        return;
      }

      try {
        const parsedUser = JSON.parse(storedUserRaw);
        if (!USE_MOCK_API) {
          const response = await authAPI.getMe();
          setUser(response.data?.user || response.data || parsedUser);
          setToken(storedToken);
        } else {
          setUser(parsedUser);
          setToken(storedToken);
        }
      } catch {
        clearSession();
      } finally {
        setAuthLoading(false);
      }
    };

    hydrate();
  }, [clearSession]);

  
const login = useCallback(
  async ({ email, password, rememberMe = true }) => {
    const response = await authAPI.login({
      email: email.trim().toLowerCase(),
      password,
    });

    const { user: apiUser, token: apiToken } = response.data;

    if (!apiUser || !apiToken) {
      throw new Error('Invalid login response from server.');
    }

    persistSession(apiUser, apiToken, rememberMe);

    return apiUser;
  },
  [persistSession]
);


const register = useCallback(
  async (formValues) => {
    const response = await authAPI.register({
      name: formValues.fullName.trim(),
      email: formValues.email.trim().toLowerCase(),
      password: formValues.password,
    });

    const { user: apiUser, token: apiToken } = response.data;

    if (!apiUser || !apiToken) {
      throw new Error('Invalid registration response from server.');
    }

    persistSession(apiUser, apiToken, true);

    return apiUser;
  },
  [persistSession]
);


 

  const updateCurrentUser = useCallback(
    (updates) => {
      setUser((prev) => {
        if (!prev) return prev;
        const next = { ...prev, ...updates };
        if (localStorage.getItem(USER_STORAGE_KEY)) {
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(next));
        } else if (sessionStorage.getItem(USER_STORAGE_KEY)) {
          sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(next));
        }
        return next;
      });
    },
    []
  );

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        authLoading,
        login,
        register,
        updateCurrentUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
