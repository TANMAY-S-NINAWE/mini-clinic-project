import React, { createContext, useCallback, useContext, useState } from 'react';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_CLINIC_SETTINGS,
  INITIAL_CONSULTATIONS,
  INITIAL_DOCTORS,
  INITIAL_PATIENTS,
} from '../data/mockData.js';
import {
  adminAPI,
  appointmentsAPI,
  consultationsAPI,
  doctorsAPI,
  patientsAPI,
  USE_MOCK_API,
} from '../services/api.js';
import { generateAppointmentCode, getTodayISO } from '../utils/formatters.js';

export const ClinicContext = createContext(null);

export const ClinicProvider = ({ children }) => {
  const [doctors, setDoctors] = useState(INITIAL_DOCTORS);
  const [patients, setPatients] = useState(INITIAL_PATIENTS);
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [consultations, setConsultations] = useState(INITIAL_CONSULTATIONS);
  const [clinicSettings, setClinicSettings] = useState(INITIAL_CLINIC_SETTINGS);
  const [busy, setBusy] = useState(false);
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, message, type = 'success', duration = 3800 }) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, message, type }]);
      if (duration > 0) {
        setTimeout(() => dismissToast(id), duration);
      }
      return id;
    },
    [dismissToast]
  );

  // Sync newly registered patient into the shared patients roster
  const ensurePatientInRoster = useCallback((patientUser) => {
    if (!patientUser || patientUser.role !== 'patient') return;
    setPatients((prev) => {
      const exists = prev.some(
        (p) => p.id === patientUser.id || p.email.toLowerCase() === patientUser.email.toLowerCase()
      );
      if (exists) return prev;
      return [
        {
          id: patientUser.id,
          fullName: patientUser.fullName,
          email: patientUser.email,
          phone: patientUser.phone || '—',
          dob: patientUser.dob || '',
          gender: patientUser.gender || 'Other',
          address: patientUser.address || '',
          registeredAt: patientUser.registeredAt || getTodayISO(),
          bloodGroup: 'Not specified',
        },
        ...prev,
      ];
    });
  }, []);

  const refreshAdminDashboard = useCallback(async () => {
    if (!USE_MOCK_API) {
      const res = await adminAPI.getDashboard();
      return res.data;
    }
    return {
      totalDoctors: doctors.length,
      totalPatients: patients.length,
      totalAppointments: appointments.length,
      pendingAppointments: appointments.filter((a) => a.status === 'Pending').length,
      completedAppointments: appointments.filter((a) => a.status === 'Completed').length,
    };
  }, [appointments, doctors.length, patients.length]);

  const addDoctor = useCallback(
    async (payload) => {
      setBusy(true);
      try {
        if (!USE_MOCK_API) {
          const res = await doctorsAPI.create(payload);
          setDoctors((prev) => [res.data, ...prev]);
          showToast({ title: 'Doctor Added', message: `${payload.fullName} joined the directory.` });
          return res.data;
        }
        await new Promise((r) => setTimeout(r, 300));
        const newDoc = {
          ...payload,
          id: `doc-${Date.now().toString().slice(-5)}`,
          experience: Number(payload.experience),
          consultationFee: Number(payload.consultationFee),
          status: payload.status || 'Active',
          avatarColor: '#2563EB',
        };
        setDoctors((prev) => [newDoc, ...prev]);
        showToast({ title: 'Doctor Added', message: `${newDoc.fullName} has been added.` });
        return newDoc;
      } finally {
        setBusy(false);
      }
    },
    [showToast]
  );

  const updateDoctor = useCallback(
    async (id, payload) => {
      setBusy(true);
      try {
        if (!USE_MOCK_API) {
          const res = await doctorsAPI.update(id, payload);
          setDoctors((prev) => prev.map((d) => (d.id === id ? res.data : d)));
          showToast({ title: 'Profile Updated', message: `${payload.fullName} updated successfully.` });
          return res.data;
        }
        await new Promise((r) => setTimeout(r, 250));
        let updated = null;
        setDoctors((prev) =>
          prev.map((d) => {
            if (d.id === id) {
              updated = {
                ...d,
                ...payload,
                experience: Number(payload.experience ?? d.experience),
                consultationFee: Number(payload.consultationFee ?? d.consultationFee),
              };
              return updated;
            }
            return d;
          })
        );
        showToast({ title: 'Doctor Updated', message: 'Doctor record saved.' });
        return updated;
      } finally {
        setBusy(false);
      }
    },
    [showToast]
  );

  const toggleDoctorStatus = useCallback(
    async (doctor) => {
      const nextStatus = doctor.status === 'Active' ? 'Inactive' : 'Active';
      setBusy(true);
      try {
        if (!USE_MOCK_API) {
          if (nextStatus === 'Inactive') {
            await doctorsAPI.remove(doctor.id);
          } else {
            await doctorsAPI.update(doctor.id, { status: 'Active' });
          }
        } else {
          await new Promise((r) => setTimeout(r, 200));
        }
        setDoctors((prev) =>
          prev.map((d) => (d.id === doctor.id ? { ...d, status: nextStatus } : d))
        );
        showToast({
          title: nextStatus === 'Active' ? 'Doctor Activated' : 'Doctor Deactivated',
          message: `${doctor.fullName} is now ${nextStatus}.`,
          type: nextStatus === 'Active' ? 'success' : 'warning',
        });
      } finally {
        setBusy(false);
      }
    },
    [showToast]
  );

  const updatePatient = useCallback(
    async (id, payload) => {
      setBusy(true);
      try {
        if (!USE_MOCK_API) {
          const res = await patientsAPI.update(id, payload);
          setPatients((prev) => prev.map((p) => (p.id === id ? res.data : p)));
          showToast({ title: 'Patient Updated', message: 'Patient details updated.' });
          return res.data;
        }
        await new Promise((r) => setTimeout(r, 250));
        setPatients((prev) => prev.map((p) => (p.id === id ? { ...p, ...payload } : p)));
        showToast({ title: 'Profile Saved', message: 'Patient record updated successfully.' });
        return payload;
      } finally {
        setBusy(false);
      }
    },
    [showToast]
  );

  const bookAppointment = useCallback(
    async (payload) => {
      setBusy(true);
      try {
        if (!USE_MOCK_API) {
          const res = await appointmentsAPI.create(payload);
          setAppointments((prev) => [res.data, ...prev]);
          showToast({ title: 'Appointment Booked', message: 'Your appointment request was submitted.' });
          return res.data;
        }
        await new Promise((r) => setTimeout(r, 350));
        const newApt = {
          id: `apt-${Date.now().toString().slice(-5)}`,
          code: generateAppointmentCode(appointments.length),
          ...payload,
          status: 'Pending',
          createdAt: getTodayISO(),
        };
        setAppointments((prev) => [newApt, ...prev]);
        showToast({
          title: 'Appointment Confirmed',
          message: `Booked ${newApt.code} with ${newApt.doctorName} on ${newApt.date}.`,
        });
        return newApt;
      } finally {
        setBusy(false);
      }
    },
    [appointments.length, showToast]
  );

  const updateAppointmentStatus = useCallback(
    async (id, status, reasonNote = '') => {
      setBusy(true);
      try {
        if (!USE_MOCK_API) {
          await appointmentsAPI.updateStatus(id, status, reasonNote);
        } else {
          await new Promise((r) => setTimeout(r, 220));
        }
        setAppointments((prev) =>
          prev.map((apt) => (apt.id === id ? { ...apt, status } : apt))
        );
        const typeMap = {
          Approved: 'success',
          Completed: 'success',
          Rejected: 'danger',
          Cancelled: 'warning',
        };
        showToast({
          title: `Appointment ${status}`,
          message: `Appointment status changed to ${status}.`,
          type: typeMap[status] || 'info',
        });
      } finally {
        setBusy(false);
      }
    },
    [showToast]
  );

  const cancelAppointment = useCallback(
    async (id, reason = '') => {
      setBusy(true);
      try {
        if (!USE_MOCK_API) {
          await appointmentsAPI.cancel(id, reason);
        } else {
          await new Promise((r) => setTimeout(r, 220));
        }
        setAppointments((prev) =>
          prev.map((apt) => (apt.id === id ? { ...apt, status: 'Cancelled' } : apt))
        );
        showToast({
          title: 'Appointment Cancelled',
          message: 'The appointment slot has been released.',
          type: 'warning',
        });
      } finally {
        setBusy(false);
      }
    },
    [showToast]
  );

  const saveConsultation = useCallback(
    async ({ appointmentId, diagnosis, notes, prescriptions, doctorName }) => {
      setBusy(true);
      try {
        const record = {
          appointmentId,
          diagnosis,
          notes,
          prescriptions,
          doctorName,
          updatedAt: getTodayISO(),
        };
        if (!USE_MOCK_API) {
          await consultationsAPI.save(record);
        } else {
          await new Promise((r) => setTimeout(r, 300));
        }
        setConsultations((prev) => ({
          ...prev,
          [appointmentId]: record,
        }));
        setAppointments((prev) =>
          prev.map((apt) =>
            apt.id === appointmentId ? { ...apt, status: 'Completed' } : apt
          )
        );
        showToast({
          title: 'Consultation Saved',
          message: 'Diagnosis, notes, and prescription saved. Appointment marked Completed.',
        });
        return record;
      } finally {
        setBusy(false);
      }
    },
    [showToast]
  );

  const updateClinicSettings = useCallback(
    (nextSettings) => {
      setClinicSettings((prev) => ({ ...prev, ...nextSettings }));
      showToast({
        title: 'Settings Saved',
        message: 'Clinic preferences have been updated.',
      });
    },
    [showToast]
  );

  return (
    <ClinicContext.Provider
      value={{
        doctors,
        patients,
        appointments,
        consultations,
        clinicSettings,
        busy,
        toasts,
        showToast,
        dismissToast,
        ensurePatientInRoster,
        refreshAdminDashboard,
        addDoctor,
        updateDoctor,
        toggleDoctorStatus,
        updatePatient,
        bookAppointment,
        updateAppointmentStatus,
        cancelAppointment,
        saveConsultation,
        updateClinicSettings,
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
};

export const useClinic = () => {
  const ctx = useContext(ClinicContext);
  if (!ctx) throw new Error('useClinic must be used within a ClinicProvider');
  return ctx;
};
