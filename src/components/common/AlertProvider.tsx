'use client';

import React, { createContext, useContext } from 'react';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { useAlert, AlertState } from '@/hooks/useAlert';
import { 
  CheckCircle, 
  AlertCircle, 
  AlertTriangle, 
  Info,
  X 
} from 'lucide-react';

interface AlertContextType {
  showAlert: (alert: Omit<AlertState, 'id'>) => string;
  dismissAlert: (id: string) => void;
  dismissAllAlerts: () => void;
  showSuccess: (message: string, title?: string, duration?: number) => string;
  showError: (message: string, title?: string, duration?: number) => string;
  showWarning: (message: string, title?: string, duration?: number) => string;
  showInfo: (message: string, title?: string, duration?: number) => string;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export function useAlertContext() {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlertContext must be used within an AlertProvider');
  }
  return context;
}

interface AlertProviderProps {
  children: React.ReactNode;
}

export function AlertProvider({ children }: AlertProviderProps) {
  const {
    alerts,
    showAlert,
    dismissAlert,
    dismissAllAlerts,
    showSuccess,
    showError,
    showWarning,
    showInfo
  } = useAlert();

  const getIcon = (variant: AlertState['variant']) => {
    switch (variant) {
      case 'success':
        return <CheckCircle className="h-4 w-4" />;
      case 'destructive':
        return <AlertCircle className="h-4 w-4" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4" />;
      case 'info':
        return <Info className="h-4 w-4" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  return (
    <AlertContext.Provider value={{
      showAlert,
      dismissAlert,
      dismissAllAlerts,
      showSuccess,
      showError,
      showWarning,
      showInfo
    }}>
      {children}
      
      {/* Alert Container */}
      {alerts.length > 0 && (
        <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm w-full">
          {alerts.map((alert) => (
            <Alert 
              key={alert.id} 
              variant={alert.variant}
              className="relative animate-in slide-in-from-right duration-300 shadow-lg"
            >
              {getIcon(alert.variant)}
              {alert.title && <AlertTitle className="pr-8">{alert.title}</AlertTitle>}
              <AlertDescription className="pr-8">
                {alert.message}
              </AlertDescription>
              <button
                onClick={() => dismissAlert(alert.id)}
                className="absolute top-4 right-4 text-current hover:opacity-70 transition-opacity"
                aria-label="關閉提示"
              >
                <X className="h-4 w-4" />
              </button>
            </Alert>
          ))}
        </div>
      )}
    </AlertContext.Provider>
  );
}

// 便利的 hook，可以直接使用 alert 功能
export function useAlerts() {
  return useAlertContext();
}