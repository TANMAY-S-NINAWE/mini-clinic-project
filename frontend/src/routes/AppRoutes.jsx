import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/common/ProtectedRoute.jsx';
import { getRoleDashboardPath, useAuth } from '../context/AuthContext.jsx';

import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';

import AdminDashboard from '../pages/admin/AdminDashboard.jsx';
import AdminReports from '../pages/admin/AdminReports.jsx';
import AdminSettings from '../pages/admin/AdminSettings.jsx';
import ManageAppointments from '../pages/admin/ManageAppointments.jsx';
import ManageDoctors from '../pages/admin/ManageDoctors.jsx';
import ManagePatients from '../pages/admin/ManagePatients.jsx';

import DoctorAppointments from '../pages/doctor/DoctorAppointments.jsx';
import DoctorConsultations from '../pages/doctor/DoctorConsultations.jsx';
import DoctorDashboard from '../pages/doctor/DoctorDashboard.jsx';
import DoctorPatients from '../pages/doctor/DoctorPatients.jsx';
import DoctorProfile from '../pages/doctor/DoctorProfile.jsx';

import AppointmentHistory from '../pages/patient/AppointmentHistory.jsx';
import BookAppointment from '../pages/patient/BookAppointment.jsx';
import FindDoctors from '../pages/patient/FindDoctors.jsx';
import MyAppointments from '../pages/patient/MyAppointments.jsx';
import PatientDashboard from '../pages/patient/PatientDashboard.jsx';
import PatientProfile from '../pages/patient/PatientProfile.jsx';

const RootRedirect = () => {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated && user) {
    return <Navigate to={getRoleDashboardPath(user.role)} replace />;
  }
  return <Navigate to="/login" replace />;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<RootRedirect />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />

    {/* Admin Protected Routes */}
    <Route
      path="/admin/dashboard"
      element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminDashboard />
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/doctors"
      element={
        <ProtectedRoute allowedRoles={['admin']}>
          <ManageDoctors />
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/patients"
      element={
        <ProtectedRoute allowedRoles={['admin']}>
          <ManagePatients />
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/appointments"
      element={
        <ProtectedRoute allowedRoles={['admin']}>
          <ManageAppointments />
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/reports"
      element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminReports />
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/settings"
      element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminSettings />
        </ProtectedRoute>
      }
    />

    {/* Doctor Protected Routes */}
    <Route
      path="/doctor/dashboard"
      element={
        <ProtectedRoute allowedRoles={['doctor']}>
          <DoctorDashboard />
        </ProtectedRoute>
      }
    />
    <Route
      path="/doctor/appointments"
      element={
        <ProtectedRoute allowedRoles={['doctor']}>
          <DoctorAppointments />
        </ProtectedRoute>
      }
    />
    <Route
      path="/doctor/patients"
      element={
        <ProtectedRoute allowedRoles={['doctor']}>
          <DoctorPatients />
        </ProtectedRoute>
      }
    />
    <Route
      path="/doctor/consultations"
      element={
        <ProtectedRoute allowedRoles={['doctor']}>
          <DoctorConsultations />
        </ProtectedRoute>
      }
    />
    <Route
      path="/doctor/profile"
      element={
        <ProtectedRoute allowedRoles={['doctor']}>
          <DoctorProfile />
        </ProtectedRoute>
      }
    />

    {/* Patient Protected Routes */}
    <Route
      path="/patient/dashboard"
      element={
        <ProtectedRoute allowedRoles={['patient']}>
          <PatientDashboard />
        </ProtectedRoute>
      }
    />
    <Route
      path="/patient/doctors"
      element={
        <ProtectedRoute allowedRoles={['patient']}>
          <FindDoctors />
        </ProtectedRoute>
      }
    />
    <Route
      path="/patient/book"
      element={
        <ProtectedRoute allowedRoles={['patient']}>
          <BookAppointment />
        </ProtectedRoute>
      }
    />
    <Route
      path="/patient/appointments"
      element={
        <ProtectedRoute allowedRoles={['patient']}>
          <MyAppointments />
        </ProtectedRoute>
      }
    />
    <Route
      path="/patient/history"
      element={
        <ProtectedRoute allowedRoles={['patient']}>
          <AppointmentHistory />
        </ProtectedRoute>
      }
    />
    <Route
      path="/patient/profile"
      element={
        <ProtectedRoute allowedRoles={['patient']}>
          <PatientProfile />
        </ProtectedRoute>
      }
    />

    {/* Fallback */}
    <Route path="*" element={<RootRedirect />} />
  </Routes>
);

export default AppRoutes;
