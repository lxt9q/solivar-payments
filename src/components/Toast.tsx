import React from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { ToastPayload } from '../utils/deepLink';

interface ToastProps {
  toast: ToastPayload | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] inset-x-0 px-4 flex justify-center pointer-events-none z-50"
    >
      <div className="pointer-events-auto w-full max-w-md rounded-2xl bg-[#0D1E1E]/95 dark:bg-[#102424]/95 text-[#F3F8F8] border border-[#2D6E6E]/70 shadow-[0_16px_40px_-10px_rgba(0,0,0,0.6)] backdrop-blur-xl px-4 py-3.5 flex items-start gap-3 animate-fade-slide-up">
        <div className="mt-0.5 shrink-0 w-7 h-7 rounded-full bg-[#2D6E6E]/25 border border-[#3B8F8F]/40 flex items-center justify-center text-[#5CC4C4]">
          <CheckCircle2 className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold leading-snug text-[#F3F8F8]">
            {toast.title}
          </p>
          {toast.description && (
            <p className="mt-1 text-xs leading-relaxed text-[#A5C0C0]">
              {toast.description}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="إغلاق الإشعار"
          className="shrink-0 p-1 rounded-lg text-[#8FA8A8] hover:text-[#F3F8F8] hover:bg-white/10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
