"use client";
import React from 'react';

interface ClayBadgeProps {
  children: React.ReactNode;
  variant?: 'gold' | 'emerald' | 'amber' | 'slate' | 'rose';
  icon?: React.ReactNode;
  className?: string;
}

export default function ClayBadge({
  children,
  variant = 'gold',
  icon,
  className = '',
}: ClayBadgeProps) {
  const variantStyles = {
    gold: "clay-badge text-stone-900 font-semibold",
    emerald: "bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 font-semibold shadow-sm",
    amber: "bg-amber-500/10 border border-amber-500/20 text-amber-800 font-semibold shadow-sm",
    slate: "bg-slate-200/60 border border-slate-300 text-stone-700 font-medium",
    rose: "bg-rose-500/10 border border-rose-500/20 text-rose-700 font-semibold shadow-sm",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs rounded-full transition-transform cursor-default ${variantStyles[variant]} ${className}`}
    >
      {icon && <span className="inline-flex shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
