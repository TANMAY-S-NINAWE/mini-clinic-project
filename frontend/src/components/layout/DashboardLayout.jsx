import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import ConfirmationDialog from '../common/ConfirmationDialog.jsx';
import Navbar from './Navbar.jsx';
import Sidebar from './Sidebar.jsx';

const DashboardLayout = ({ pageTitle, children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleConfirmLogout = () => {
    setConfirmLogout(false);
    logout();
    navigate('/login');
  };

  return (
    <div className="cp-shell">
      <Sidebar
        role={user?.role}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={() => setConfirmLogout(true)}
      />

      <div className="cp-main-wrap">
        <Navbar
          user={user}
          pageTitle={pageTitle}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          onLogout={() => setConfirmLogout(true)}
        />

        <main className="cp-content">{children}</main>

        <footer className="px-4 py-3 border-top bg-white text-muted d-flex flex-wrap justify-content-between align-items-center gap-2" style={{ fontSize: '0.78rem' }}>
          <span>CarePulse Mini Clinic Management System</span>
          <span>
            UI access control active • Backend API enforces production authorization
          </span>
        </footer>
      </div>

      <ConfirmationDialog
        isOpen={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleConfirmLogout}
        title="Sign Out"
        message="Are you sure you want to end your current session?"
        confirmText="Sign Out"
        variant="warning"
      />
    </div>
  );
};

export default DashboardLayout;
