import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Toast, ToastRegion } from '../design';

type ToastSeverity = 'success' | 'error' | 'info';

interface ToastContextProps {
  showToast: (message: string, severity?: ToastSeverity) => void;
}

const ToastContext = createContext<ToastContextProps | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [toast, setToast] = useState<{ message: string; severity: ToastSeverity } | null>(null);
  const hide = useCallback(() => setToast(null), []);
  const showToast = useCallback((message: string, severity: ToastSeverity = 'info') => setToast({ message, severity }), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(hide, 4000);
    return () => clearTimeout(timer);
  }, [toast, hide]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastRegion>
        {toast && <Toast kind={toast.severity === 'success' ? 'ok' : toast.severity} onClose={hide} labels={{ ok: 'Ok', error: 'Error', info: 'Info', close: t('common.close') }}>{toast.message}</Toast>}
      </ToastRegion>
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast debe ser usado dentro de un ToastProvider');
  }
  return context;
};
