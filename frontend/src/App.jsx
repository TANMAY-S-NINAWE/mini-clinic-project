import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import ToastContainer from './components/common/ToastContainer.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ClinicProvider } from './context/ClinicContext.jsx';
import AppRoutes from './routes/AppRoutes.jsx';

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <ClinicProvider>
        <AppRoutes />
        <ToastContainer />
      </ClinicProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
