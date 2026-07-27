"use client";
import React from 'react';
import { Bell, ShieldCheck } from 'lucide-react';
import GlassDropdown from './ui/GlassDropdown';

interface NavbarProps {
  title?: string;
}

export default function Navbar({ title = "Recruitment Command" }: NavbarProps) {
  return (
    <header className="h-16 border-b border-[#dfd7ca] bg-[#FAF8F5]/80 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-40 w-[calc(100%-16rem)] ml-64">
      {/* Title */}
      <h1 className="font-bold text-lg text-stone-900 tracking-tight">{title}</h1>

      {/* Utilities */}
      <div className="flex items-center gap-6">
        {/* Status Indicator */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Local Engine Active</span>
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-[#EFECE6] transition-all">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-700 rounded-full animate-pulse"></span>
        </button>

        {/* Divider */}
        <div className="h-6 w-[1px] bg-[#dfd7ca]"></div>

        {/* User Dropdown */}
        <GlassDropdown />
      </div>
    </header>
  );
}
