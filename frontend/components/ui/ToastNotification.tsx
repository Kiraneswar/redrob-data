"use client";
import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

interface ToastNotificationProps {
  type?: 'success' | 'error' | 'info';
  message: string;
  onClose?: () => void;
  className?: string;
}

export default function ToastNotification({
  type = 'info',
  message,
  onClose,
  className = '',
}: ToastNotificationProps) {
  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />,
    info: <Info className="w-5 h-5 text-amber-600 shrink-0" />,
  };

  const borders = {
    success: "border-emerald-500/30 bg-emerald-500/5 text-emerald-900",
    error: "border-rose-500/30 bg-rose-500/5 text-rose-900",
    info: "border-amber-600/30 bg-amber-600/5 text-amber-900",
  };

  return (
    <div className={`glass-card p-4 flex items-center justify-between gap-3 border shadow-xl ${borders[type]} ${className}`}>
      <div className="flex items-center gap-3">
        {icons[type]}
        <p className="text-xs font-semibold leading-relaxed">{message}</p>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-stone-400 hover:text-stone-700 transition-colors p-1 rounded-lg"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
