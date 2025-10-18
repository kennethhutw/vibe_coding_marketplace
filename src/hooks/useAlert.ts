import { useState, useCallback } from 'react';

export interface AlertState {
  id: string;
  variant: 'default' | 'destructive' | 'warning' | 'success' | 'info';
  title?: string;
  message: string;
  duration?: number;
}

export function useAlert() {
  const [alerts, setAlerts] = useState<AlertState[]>([]);

  const showAlert = useCallback((alert: Omit<AlertState, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newAlert = { ...alert, id };
    
    setAlerts(prev => [...prev, newAlert]);

    // Auto dismiss after duration
    if (alert.duration !== 0) {
      const duration = alert.duration || 5000;
      setTimeout(() => {
        dismissAlert(id);
      }, duration);
    }

    return id;
  }, []);

  const dismissAlert = useCallback((id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  }, []);

  const dismissAllAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  // Convenience methods
  const showSuccess = useCallback((message: string, title?: string, duration?: number) => {
    return showAlert({ variant: 'success', message, title, duration });
  }, [showAlert]);

  const showError = useCallback((message: string, title?: string, duration?: number) => {
    return showAlert({ variant: 'destructive', message, title, duration });
  }, [showAlert]);

  const showWarning = useCallback((message: string, title?: string, duration?: number) => {
    return showAlert({ variant: 'warning', message, title, duration });
  }, [showAlert]);

  const showInfo = useCallback((message: string, title?: string, duration?: number) => {
    return showAlert({ variant: 'info', message, title, duration });
  }, [showAlert]);

  return {
    alerts,
    showAlert,
    dismissAlert,
    dismissAllAlerts,
    showSuccess,
    showError,
    showWarning,
    showInfo
  };
}