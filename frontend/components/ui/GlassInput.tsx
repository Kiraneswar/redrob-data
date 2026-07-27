"use client";
import React from 'react';

interface GlassInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  helperText?: string;
}

export default function GlassInput({
  label,
  error,
  leftIcon,
  rightIcon,
  helperText,
  className = '',
  id,
  ...props
}: GlassInputProps) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full space-y-1.5 text-left">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold uppercase tracking-wider text-stone-700">
          {label}
        </label>
      )}
      <div className={`relative flex items-center glass-input rounded-xl overflow-hidden ${
        error ? 'border-rose-500/80 focus-within:border-rose-500 shadow-rose-500/10' : ''
      }`}>
        {leftIcon && (
          <div className="pl-3.5 text-stone-500 flex items-center justify-center pointer-events-none">
            {leftIcon}
          </div>
        )}
        <input
          id={inputId}
          className={`w-full py-2.5 px-3.5 bg-transparent text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none ${
            leftIcon ? 'pl-2.5' : ''
          } ${rightIcon ? 'pr-2.5' : ''} ${className}`}
          {...props}
        />
        {rightIcon && (
          <div className="pr-3.5 text-stone-500 flex items-center justify-center">
            {rightIcon}
          </div>
        )}
      </div>
      {error ? (
        <p className="text-xs text-rose-600 font-medium pl-1">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-stone-500 pl-1">{helperText}</p>
      ) : null}
    </div>
  );
}
