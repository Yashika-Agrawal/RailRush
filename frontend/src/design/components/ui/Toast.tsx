import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { clsx } from 'clsx';

export type ToastVariant = 'info' | 'success' | 'warning' | 'error';

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  durationMs?: number;
}

interface ToastItem extends Required<Pick<ToastInput, 'title' | 'variant'>> {
  id: string;
  description?: string;
  durationMs: number;
}

interface ToastContextType {
  toast: (input: ToastInput) => string;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

const VARIANT_META: Record<
  ToastVariant,
  { icon: React.ComponentType<{ className?: string }>; colorClass: string }
> = {
  info: { icon: Info, colorClass: 'text-info' },
  success: { icon: CheckCircle2, colorClass: 'text-success' },
  warning: { icon: AlertTriangle, colorClass: 'text-warning' },
  error: { icon: XCircle, colorClass: 'text-error' },
};

const ToastCard: React.FC<{ item: ToastItem; onDismiss: (id: string) => void }> = ({
  item,
  onDismiss,
}) => {
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(item.durationMs);
  const startRef = useRef<number>(0);

  useEffect(() => {
    if (paused) return;
    startRef.current = Date.now();
    const timer = window.setTimeout(() => {
      onDismiss(item.id);
    }, remainingRef.current);

    return () => {
      window.clearTimeout(timer);
      const elapsed = Date.now() - startRef.current;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
    };
  }, [paused, item.id, onDismiss]);

  const { icon: Icon, colorClass } = VARIANT_META[item.variant];
  const isError = item.variant === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={clsx(
        'pointer-events-auto flex items-start gap-space-3 w-full sm:w-[360px] p-space-4',
        'bg-surface-2 text-text rounded-md shadow-float border border-border/70',
        'transition-all duration-fast ease-depart'
      )}
    >
      <Icon className={clsx('w-5 h-5 shrink-0 mt-0.5', colorClass)} aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-text leading-snug">{item.title}</p>
        {item.description && (
          <p className="text-xs text-text-2 mt-0.5 leading-relaxed">{item.description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label="Dismiss notification"
        className="inline-flex items-center justify-center w-7 h-7 [@media(pointer:coarse)]:min-w-[44px] [@media(pointer:coarse)]:min-h-[44px] -m-1 rounded-xs text-text-3 hover:text-text hover:bg-surface-3 transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback((input: ToastInput) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const variant: ToastVariant = input.variant ?? 'info';
    const durationMs = input.durationMs ?? (variant === 'error' ? 8000 : 5000);
    setItems((prev) => [
      ...prev,
      {
        id,
        title: input.title,
        description: input.description,
        variant,
        durationMs,
      },
    ]);
    return id;
  }, []);

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <div
        aria-label="Notifications"
        className="fixed z-toast pointer-events-none bottom-20 inset-x-space-4 flex flex-col items-center gap-space-2 sm:bottom-auto sm:top-space-6 sm:right-space-6 sm:left-auto sm:items-end"
      >
        {items.map((item) => (
          <ToastCard key={item.id} item={item} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextType {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
