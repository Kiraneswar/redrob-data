"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  GitCompare, 
  BarChart3, 
  Settings, 
  FileSearch,
  Zap,
  LogIn,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuth();
  
  const menuItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Candidate Matcher', href: '/candidates', icon: Users },
    { name: 'Comparison Board', href: '/compare', icon: GitCompare },
    { name: 'Hiring Analytics', href: '/analytics', icon: BarChart3 },
    { name: 'Job Profiles', href: '/jobs', icon: FileSearch },
    { name: 'System Settings', href: '/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-[#F4F0E6] border-r border-[#dfd7ca] min-h-screen flex flex-col pt-6 fixed left-0 top-0 z-30">
      {/* Brand Header */}
      <Link href="/" className="px-6 mb-8 flex items-center gap-3 group">
        <div className="w-9 h-9 rounded-xl bg-amber-800 flex items-center justify-center shadow-lg shadow-amber-700/20 group-hover:scale-105 transition-transform">
          <Zap className="w-5 h-5 text-stone-900" />
        </div>
        <span className="font-bold text-xl tracking-tight text-stone-900">TalentMind <span className="text-amber-600">AI</span></span>
      </Link>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                isActive 
                  ? 'bg-amber-800/15 text-amber-800 border-l-4 border-amber-700 shadow-sm' 
                  : 'text-stone-600 hover:bg-[#EFECE6] hover:text-stone-900'
              }`}
            >
              <Icon className="w-4.5 h-4.5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User Session Footer Badge */}
      <div className="p-4 border-t border-[#dfd7ca]">
        {isAuthenticated && user ? (
          <div className="glass-card p-3 rounded-xl border border-stone-300/60 bg-white/50">
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <p className="text-[11px] font-bold text-stone-850 truncate">{user.name}</p>
            </div>
            <p className="text-[10px] text-stone-500 truncate">{user.company} • {user.role}</p>
          </div>
        ) : (
          <Link
            href="/login"
            className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-amber-800/20 hover:bg-amber-800/30 text-amber-900 font-bold text-xs transition-all border border-amber-700/30"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In to Save State</span>
          </Link>
        )}
        <div className="mt-3 text-[10px] text-stone-400 text-center">
          TalentMind Platform v1.0 • Redrob
        </div>
      </div>
    </aside>
  );
}
