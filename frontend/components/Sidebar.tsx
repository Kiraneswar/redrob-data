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
  Zap
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  
  const menuItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Candidate Matcher', href: '/candidates', icon: Users },
    { name: 'Comparison Board', href: '/compare', icon: GitCompare },
    { name: 'Hiring Analytics', href: '/analytics', icon: BarChart3 },
    { name: 'Job Profiles', href: '/jobs', icon: FileSearch },
    { name: 'System Settings', href: '/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-[#F4F0E6] border-r border-[#dfd7ca] min-h-screen flex flex-col pt-6 fixed left-0 top-0">
      {/* Brand Header */}
      <div className="px-6 mb-8 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-amber-800 flex items-center justify-center shadow-lg shadow-amber-700/20">
          <Zap className="w-5 h-5 text-stone-900" />
        </div>
        <span className="font-bold text-xl tracking-tight text-stone-900">TalentMind <span className="text-amber-600">AI</span></span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                isActive 
                  ? 'bg-amber-800/15 text-amber-600 border-l-2 border-amber-700' 
                  : 'text-stone-600 hover:bg-[#EFECE6] hover:text-stone-850'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-[#dfd7ca] text-xs text-stone-500">
        <p>TalentMind Platform v1.0</p>
        <p className="mt-1 text-stone-500">Redrob AI Hackathon</p>
      </div>
    </aside>
  );
}
