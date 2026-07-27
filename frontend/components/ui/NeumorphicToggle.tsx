"use client";
import React from 'react';

interface NeumorphicToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  className?: string;
}

export default function NeumorphicToggle({
  checked,
  onChange,
  label,
  className = '',
}: NeumorphicToggleProps) {
  return (
    <label className={`inline-flex items-center gap-3 cursor-pointer select-none ${className}`}>
      <div
        onClick={() => onChange(!checked)}
        className={`w-12 h-6.5 rounded-full p-0.5 transition-colors duration-300 relative ${
          checked ? 'bg-amber-800 border border-amber-700' : 'neumorphic-inset border border-stone-300/40'
        }`}
      >
        <div
          className={`w-5 h-5 rounded-full bg-stone-900 shadow-md transform transition-transform duration-300 flex items-center justify-center ${
            checked ? 'translate-x-5.5 bg-amber-400' : 'translate-x-0'
          }`}
        />
      </div>
      {label && <span className="text-sm font-medium text-stone-800">{label}</span>}
    </label>
  );
}
