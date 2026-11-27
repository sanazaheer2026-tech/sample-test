import React from 'react';
import { Check, Info, AlertCircle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../context/StoreContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStore();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto flex items-center justify-between gap-3 bg-[#30231F] text-white px-4 py-3 shadow-lg border border-[#C5A77D]/30"
          >
            <div className="flex items-center gap-2.5 text-sm">
              {toast.type === 'success' && <Check className="w-4 h-4 text-[#C5A77D] shrink-0" />}
              {toast.type === 'info' && <Info className="w-4 h-4 text-[#E9DED5] shrink-0" />}
              {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-[#B77C75] shrink-0" />}
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-white/60 hover:text-white transition-colors p-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
