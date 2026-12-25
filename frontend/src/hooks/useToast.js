import { useContext } from 'react';
import { ClinicContext } from '../context/ClinicContext.jsx';

export const useToast = () => {
  const ctx = useContext(ClinicContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ClinicProvider');
  }
  return {
    toasts: ctx.toasts,
    showToast: ctx.showToast,
    dismissToast: ctx.dismissToast,
  };
};

export default useToast;
