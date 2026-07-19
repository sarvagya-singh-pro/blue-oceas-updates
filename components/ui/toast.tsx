'use client';
import * as React from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';
export interface Toast { id: string; message: string; variant?: ToastVariant; duration?: number; }
interface ToastItemProps extends Toast { onDismiss: (id: string) => void; }

const icons: Record<ToastVariant, React.ReactNode> = {
  success: <CheckCircle className="w-4 h-4 text-ocean-teal" />,
  error: <AlertCircle className="w-4 h-4 text-coral" />,
  warning: <AlertCircle className="w-4 h-4 text-amber" />,
  info: <Info className="w-4 h-4 text-periwinkle" />,
};

const variantStyles: Record<ToastVariant, string> = {
  success: 'border-ocean-teal/30 bg-ocean-teal/5',
  error: 'border-coral/30 bg-coral/5',
  warning: 'border-amber/30 bg-amber/5',
  info: 'border-periwinkle/30 bg-periwinkle/5',
};

function ToastItem({ id, message, variant = 'info', duration = 4000, onDismiss }: ToastItemProps) {
  React.useEffect(() => {
    const t = setTimeout(() => onDismiss(id), duration);
    return () => clearTimeout(t);
  }, [id, duration, onDismiss]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex items-start gap-3 px-4 py-3 rounded-card border bg-paper min-w-[280px] max-w-[420px]',
        variantStyles[variant]
      )}
    >
      <span className="mt-px flex-shrink-0">{icons[variant]}</span>
      <p className="flex-1 text-sm text-ink-800 font-sans">{message}</p>
      <button
        onClick={() => onDismiss(id)}
        className="text-ink-400 hover:text-ink-700 transition-colors -mt-0.5 flex-shrink-0"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

interface ToastContextValue { addToast: (message: string, variant?: ToastVariant, duration?: number) => void; }
const ToastContext = React.createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);
  const addToast = React.useCallback((message: string, variant: ToastVariant = 'info', duration = 4000) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, variant, duration }]);
  }, []);
  const dismiss = React.useCallback((id: string) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2" aria-live="polite">
        {toasts.map((t) => <ToastItem key={t.id} {...t} onDismiss={dismiss} />)}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
}
