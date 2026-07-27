"use client";
import React from 'react';
import { Loader2 } from 'lucide-react';

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'neumorphic';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export default function GlassButton({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}: GlassButtonProps) {
  const baseStyles = "relative inline-flex items-center justify-center font-semibold transition-all duration-200 cursor-pointer overflow-hidden active:scale-[0.98]";

  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs rounded-lg gap-1.5",
    md: "px-5 py-2.5 text-sm rounded-xl gap-2",
    lg: "px-8 py-3.5 text-base rounded-2xl gap-2.5",
  };

  const variantStyles = {
    primary: "bg-amber-800 hover:bg-amber-700 text-stone-900 shadow-lg shadow-amber-700/20 border border-amber-700/30 hover:shadow-amber-700/35",
    secondary: "bg-white/70 hover:bg-white/90 text-stone-850 border border-stone-300/60 backdrop-blur-md shadow-sm hover:border-stone-400",
    ghost: "bg-transparent text-stone-700 hover:bg-stone-200/50 hover:text-stone-900",
    danger: "bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 border border-rose-500/30",
    neumorphic: "neumorphic-btn text-stone-850 font-bold border border-stone-200/50",
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${
        disabled || isLoading ? 'opacity-60 cursor-not-allowed transform-none shadow-none' : ''
      } ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : (
        leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
    </button>
  );
}
