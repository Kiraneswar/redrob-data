"use client";
import React from 'react';
import { Bell, Search, ShieldCheck } from 'lucide-react';

interface NavbarProps {
  title?: string;
}

export default function Navbar({ title = "Recruitment Command" }: NavbarProps) {
  return (
    <header className="h-16 border-b border-[#dfd7ca] bg-[#FAF8F5]/80 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-40 w-[calc(100%-16rem)] ml-64">
      {/* Title */}
      <h1 className="font-semibold text-lg text-stone-900">{title}</h1>

      {/* Utilities */}
      <div className="flex items-center gap-6">
        {/* Status Indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Local API Active</span>
        </div>

        {/* Notifications */}
        <button className="relative p-1.5 rounded-lg text-stone-600 hover:text-stone-850 hover:bg-[#EFECE6] transition-all">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-amber-700 rounded-full"></span>
        </button>

        {/* Divider */}
        <div className="h-6 w-[1px] bg-[#dfd7ca]"></div>

        {/* User profile */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-amber-700 flex items-center justify-center font-semibold text-xs text-stone-900 shadow-md shadow-amber-700/10">
            HR
          </div>
          <div className="text-left hidden md:block">
            <p className="text-xs font-medium text-stone-800">Recruiter Admin</p>
            <p className="text-[10px] text-stone-500">TalentMind Org</p>
          </div>
        </div>
      </div>
    </header>
  );
}
