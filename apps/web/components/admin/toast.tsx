'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, CheckCircle, Close } from '../icons';

export type ToastState = { message: string; tone: 'ok' | 'error' } | null;

export function useToast() {
  const [toast, setToast] = useState<ToastState>(null);
  const show = useCallback((message: string, tone: 'ok' | 'error' = 'ok') => {
    setToast({ message, tone });
  }, []);
  const clear = useCallback(() => setToast(null), []);
  return { toast, show, clear };
}

export function Toast({ toast, onClose }: { toast: ToastState; onClose: () => void }) {
  const [paused, setPaused] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!toast || paused) return;
    timer.current = setTimeout(onClose, 4500);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [toast, paused, onClose]);

  if (!toast) return null;

  return (
    <div
      className={`toast ${toast.tone === 'error' ? 'toast--error' : ''}`}
      role="status"
      aria-live="polite"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {toast.tone === 'error' ? <Alert size={16} /> : <CheckCircle size={16} />}
      <span>{toast.message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        style={{ marginLeft: 'auto', color: 'inherit', opacity: 0.7 }}
      >
        <Close size={14} />
      </button>
    </div>
  );
}
