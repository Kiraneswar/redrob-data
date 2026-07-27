"use client";
import React, { useState, useRef, useEffect } from 'react';
import { LogOut, User, Building2, ShieldCheck, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Link from 'next/link';

export default function GlassDropdown() {
  const { user, logout, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!isAuthenticated || !user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="px-4 py-2 rounded-lg text-xs font-semibold text-stone-700 hover:text-stone-900 hover:bg-stone-200/50 transition-all"
        >
          Sign In
        </Link>
        <Link
          href="/signup"
          className="px-4 py-2 rounded-lg text-xs font-bold bg-amber-800 hover:bg-amber-700 text-stone-900 shadow-md shadow-amber-700/15 transition-all"
        >
          Sign Up
        </Link>
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-stone-200/50 transition-all text-left"
      >
        <div className="w-8 h-8 rounded-full bg-amber-800 flex items-center justify-center font-bold text-xs text-stone-900 shadow-md shadow-amber-700/20 ring-2 ring-amber-700/30">
          {user.avatar_initials}
        </div>
        <div className="hidden md:block">
          <p className="text-xs font-bold text-stone-850 leading-tight">{user.name}</p>
          <p className="text-[10px] text-stone-500">{user.role}</p>
        </div>
        <ChevronDown className={`w-3.5 h-3.5 text-stone-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 glass-card p-3 shadow-2xl z-50 border border-white/80 animate-in fade-in duration-150">
          <div className="p-3 border-b border-stone-200/60 mb-2">
            <p className="text-sm font-bold text-stone-900">{user.name}</p>
            <p className="text-xs text-stone-500 truncate">{user.email}</p>
            <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-800 text-[10px] font-semibold">
              <Building2 className="w-3 h-3" />
              <span>{user.company}</span>
            </div>
          </div>

          <div className="space-y-1">
            <Link
              href="/settings"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-stone-700 rounded-lg hover:bg-amber-700/10 hover:text-amber-800 transition-colors"
            >
              <User className="w-4 h-4" />
              <span>Profile & Preferences</span>
            </Link>
            
            <div className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-stone-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Verified Session</span>
            </div>

            <button
              onClick={() => {
                setIsOpen(false);
                logout();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-600 rounded-lg hover:bg-rose-500/10 transition-colors text-left"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out Account</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
