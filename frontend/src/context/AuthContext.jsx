import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  authAPI,
  TOKEN_STORAGE_KEY,
  USE_MOCK_API,
  USER_STORAGE_KEY,
} from '../services/api.js';

export const AuthContext = createContext(null);

const REGISTERED_USERS_KEY = 'carepulse_registered_patients';

const DEMO_PROFILES = {
  admin: {
    id: 'admin-1',
    fullName: 'Clara Sterling',
    email: 'admin@carepulse.clinic',
    role: 'admin',
    title: 'Clinic Operations Lead',
    avatarColor: '#2563EB',
  },
  doctor: {
    id: 'doc-1',
    doctorId: 'doc-1',
    fullName: 'Dr. Elena Rostova',
    email: 'elena.rostova@carepulse.clinic',
    role: 'doctor',
    department: 'Cardiology',
    specialization: 'Interventional Cardiology',
    avatarColor: '#0F766E',
  },
  patient: {
    id: 'pat-1',
    patientId: 'pat-1',
    fullName: 'Sophia Martinez',
    email: 'sophia.martinez@example.com',
    role: 'patient',
    phone: '+1 (555) 901-2341',
    dob: '1992-04-18',
    gender: 'Female',
    address: '412 Maplewood Ave, Suite 3B, Austin, TX 78701',
    avatarColor: '#2563EB',
  },
};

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
      if (!USE_MOCK_API) {
        const response = await authAPI.login({ email, password });
        const { user: apiUser, token: apiToken } = response.data;
        persistSession(apiUser, apiToken, rememberMe);
        return apiUser;
      }

      // Mock mode: authenticate self-registered patient accounts stored locally
      await new Promise((res) => setTimeout(res, 450));
      const normalizedEmail = String(email).trim().toLowerCase();
      const registeredRaw = localStorage.getItem(REGISTERED_USERS_KEY);
      const registeredList = registeredRaw ? JSON.parse(registeredRaw) : [];

      const matched = registeredList.find(
        (u) => u.email.toLowerCase() === normalizedEmail && u.passwordCheck === btoa(password)
      );

      if (!matched) {
        throw new Error(
          'Account not found or invalid credentials. Register a new patient account or select a Demo Role Preview below.'
        );
      }

      const { passwordCheck: _omit, ...safeUser } = matched;
      persistSession(safeUser, `demo-session-${safeUser.role}-${Date.now()}`, rememberMe);
      return safeUser;
    },
    [persistSession]
  );

  const register = useCallback(
    async (formValues) => {
      if (!USE_MOCK_API) {
        const response = await authAPI.register(formValues);
        const { user: apiUser, token: apiToken } = response.data;
        persistSession(apiUser, apiToken, true);
        return apiUser;
      }

      await new Promise((res) => setTimeout(res, 500));
      const registeredRaw = localStorage.getItem(REGISTERED_USERS_KEY);
      const registeredList = registeredRaw ? JSON.parse(registeredRaw) : [];
      const normalizedEmail = formValues.email.trim().toLowerCase();

      if (registeredList.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        throw new Error('An account with this email already exists.');
      }

      const newPatientId = `pat-${Date.now().toString().slice(-5)}`;
      const newPatientUser = {
        id: newPatientId,
        patientId: newPatientId,
        fullName: formValues.fullName.trim(),
        email: normalizedEmail,
        phone: formValues.phone.trim(),
        dob: formValues.dob,
        gender: formValues.gender,
        address: formValues.address.trim(),
        role: 'patient',
        registeredAt: new Date().toISOString().slice(0, 10),
        avatarColor: '#2563EB',
      };

      const storedRecord = {
        ...newPatientUser,
        passwordCheck: btoa(formValues.password),
      };

      localStorage.setItem(
        REGISTERED_USERS_KEY,
        JSON.stringify([...registeredList, storedRecord])
      );

      persistSession(newPatientUser, `demo-session-patient-${Date.now()}`, true);
      return newPatientUser;
    },
    [persistSession]
  );

  const loginAsDemoRole = useCallback(
    async (role, rememberMe = true) => {
      await new Promise((res) => setTimeout(res, 300));
      const profile = DEMO_PROFILES[role];
      if (!profile) throw new Error('Invalid demo role selected.');
      persistSession(profile, `demo-session-${role}-${Date.now()}`, rememberMe);
      return profile;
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
        loginAsDemoRole,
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
