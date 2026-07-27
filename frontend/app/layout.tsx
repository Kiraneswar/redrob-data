"use client";
import React from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { AuthProvider } from '../context/AuthContext';
import "./globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  
  // Standalone pages that don't get the internal dashboard sidebar frame
  const isStandalonePage = pathname === '/' || pathname === '/login' || pathname === '/signup';

  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-[#FAF8F5] text-stone-900">
        <AuthProvider>
          {isStandalonePage ? (
            // Public / Auth Standalone Layout
            <main className="w-full min-h-screen">
              {children}
            </main>
          ) : (
            // Internal Dashboard Layout
            <div className="flex min-h-screen relative">
              <Sidebar />
              <div className="flex-1 flex flex-col min-h-screen">
                <Navbar title={
                  pathname === '/dashboard' ? 'Recruiter Dashboard' :
                  pathname?.startsWith('/candidates') ? 'Candidate Match Board' :
                  pathname?.startsWith('/candidate/') ? 'Candidate Resume Intelligence' :
                  pathname?.startsWith('/compare') ? 'Candidate Comparison Matrix' :
                  pathname?.startsWith('/analytics') ? 'Hiring Funnel & Bias Shield' :
                  pathname?.startsWith('/jobs') ? 'Job Description Analyzer' :
                  pathname?.startsWith('/settings') ? 'System Matching Weights' :
                  'TalentMind Intelligence'
                } />
                <main className="flex-1 p-8 ml-64 bg-[#FAF8F5]">
                  {children}
                </main>
              </div>
            </div>
          )}
        </AuthProvider>
      </body>
    </html>
  );
}
