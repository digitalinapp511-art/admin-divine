import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const typeConfig = {
  success: {
    icon: CheckCircle2,
    border: 'border-emerald-400/35',
    iconColor: 'text-emerald-400',
    glow: 'shadow-[0_8px_28px_rgba(16,185,129,0.18)]',
  },
  error: {
    icon: XCircle,
    border: 'border-rose-400/40',
    iconColor: 'text-rose-400',
    glow: 'shadow-[0_8px_28px_rgba(244,63,94,0.2)]',
  },
  warning: {
    icon: AlertTriangle,
    border: 'border-[#F6A23B]/45',
    iconColor: 'text-[#F6A23B]',
    glow: 'shadow-gold',
  },
  info: {
    icon: Info,
    border: 'border-[#E9A832]/35',
    iconColor: 'text-[#FEDB7A]',
    glow: 'shadow-gold',
  },
};

const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3 pointer-events-none"
      role="region"
      aria-label="Notifications"
    >
      {toasts.map((item) => {
        const cfg = typeConfig[item.type] || typeConfig.info;
        const Icon = cfg.icon;

        return (
          <div
            key={item.id}
            className={`pointer-events-auto animate-fade-in-up flex items-start gap-3 rounded-2xl border ${cfg.border} bg-[#261038]/95 p-4 backdrop-blur-xl ${cfg.glow}`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${cfg.iconColor}`} />
            <div className="min-w-0 flex-1">
              {item.title && (
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                  {item.title}
                </p>
              )}
              <p className="mt-0.5 text-sm text-white/95 leading-snug">{item.message}</p>
            </div>
            <button
              type="button"
              onClick={() => removeToast(item.id)}
              className="rounded-lg p-1 text-[#C8B6D8]/70 transition hover:bg-white/10 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
