import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  const toneClasses = {
    success: 'bg-leaf text-white',
    warning: 'bg-marigold text-ink',
    info: 'bg-sky text-ink',
    danger: 'bg-chili text-white',
  };

  const icons = {
    success: <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />,
    warning: <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />,
    info: <Info className="h-5 w-5 shrink-0" aria-hidden="true" />,
    danger: <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />,
  };

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 md:bottom-6"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.95 }}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border-2.5 border-ink p-3.5 shadow-brutal ${toneClasses[toast.tone]}`}
          >
            <div className="mt-0.5">{icons[toast.tone]}</div>
            <div className="flex-1 min-w-0">
              <p className="font-display text-sm font-extrabold leading-tight">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs font-medium opacity-95">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 hover:bg-black/10"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
