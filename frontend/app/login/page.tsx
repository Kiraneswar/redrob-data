"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Zap, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ShieldCheck, 
  UserCheck, 
  Sparkles,
  Building2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import GlassButton from '../../components/ui/GlassButton';
import GlassInput from '../../components/ui/GlassInput';
import ToastNotification from '../../components/ui/ToastNotification';
import ClayBadge from '../../components/ui/ClayBadge';

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading, error, clearError } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    clearError();

    if (!email.trim() || !password.trim()) {
      setLocalError('Please fill in both email and password fields.');
      return;
    }

    try {
      await login(email.trim(), password.trim());
      router.push('/dashboard');
    } catch (err: any) {
      setLocalError(err.message || 'Invalid credentials. Please try again.');
    }
  };

  const handleDemoLogin = async (demoEmail: string) => {
    setLocalError('');
    clearError();
    setEmail(demoEmail);
    setPassword('password123');
    try {
      await login(demoEmail, 'password123');
      router.push('/dashboard');
    } catch (err: any) {
      setLocalError(err.message || 'Demo login failed.');
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#FAF6F0] text-stone-900 flex items-center justify-center p-4 md:p-8 relative overflow-hidden">
      {/* Background Atmosphere Lights */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-amber-700/10 blur-3xl pointer-events-none animate-pulse-glow"></div>
      <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none animate-pulse-glow"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-amber-500/5 blur-[120px] pointer-events-none"></div>

      {/* Auth Container Card */}
      <div className="w-full max-w-md relative z-10">
        {/* Brand Logo & Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3 group mb-4">
            <div className="w-11 h-11 rounded-2xl bg-amber-800 flex items-center justify-center shadow-xl shadow-amber-700/25 group-hover:scale-105 transition-transform border border-amber-700/40">
              <Zap className="w-6 h-6 text-stone-900" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-stone-900">
              TalentMind <span className="text-amber-600">AI</span>
            </span>
          </Link>
          <p className="text-stone-600 text-sm font-medium">
            Recruitment Command & Candidate Matcher Engine
          </p>
        </div>

        {/* Morphic Form Card */}
        <div className="glass-card p-8 border border-white/80 shadow-2xl backdrop-blur-2xl relative overflow-hidden">
          {/* Top Decorative Amber Line */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-700 via-amber-500 to-amber-800"></div>

          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-stone-900">Sign In to Platform</h2>
              <p className="text-xs text-stone-500 mt-0.5">Enter your credentials to manage recruiting pipelines</p>
            </div>
            <ClayBadge variant="gold" icon={<ShieldCheck className="w-3.5 h-3.5 text-amber-800" />}>
              v1.0 Ready
            </ClayBadge>
          </div>

          {/* Toast Notification Alert */}
          {(localError || error) && (
            <ToastNotification
              type="error"
              message={localError || error || ''}
              onClose={() => {
                setLocalError('');
                clearError();
              }}
              className="mb-6"
            />
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <GlassInput
              label="Work Email Address"
              type="email"
              placeholder="recruiter@talentmind.ai"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="w-4 h-4" />}
              required
            />

            <GlassInput
              label="Account Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-stone-500 hover:text-stone-800 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              required
            />

            <GlassButton
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full shadow-amber-700/25"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Sign In to Command Center
            </GlassButton>
          </form>

          {/* Quick Demo Pre-Seeded Accounts */}
          <div className="mt-8 pt-6 border-t border-stone-200/60">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-700" />
              <span className="text-xs font-bold uppercase tracking-wider text-stone-700">
                1-Click Quick Demo Sign In
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleDemoLogin('recruiter@talentmind.ai')}
                disabled={isLoading}
                className="glass-card p-3 rounded-xl hover:border-amber-700/50 hover:bg-amber-700/10 text-left transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-2 mb-1">
                  <UserCheck className="w-3.5 h-3.5 text-amber-700 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-bold text-stone-900">Recruiter Lead</span>
                </div>
                <p className="text-[10px] text-stone-500 truncate">Sarah Jenkins</p>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('manager@talentmind.ai')}
                disabled={isLoading}
                className="glass-card p-3 rounded-xl hover:border-amber-700/50 hover:bg-amber-700/10 text-left transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Building2 className="w-3.5 h-3.5 text-amber-700 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-bold text-stone-900">Hiring Manager</span>
                </div>
                <p className="text-[10px] text-stone-500 truncate">Alex Chen</p>
              </button>
            </div>
          </div>

          {/* Bottom Signup Link */}
          <div className="mt-6 text-center text-xs text-stone-600">
            Don't have an account yet?{' '}
            <Link href="/signup" className="font-bold text-amber-800 hover:text-amber-900 hover:underline">
              Create TalentMind Account
            </Link>
          </div>
        </div>

        {/* Footer info */}
        <p className="mt-6 text-center text-xs text-stone-400">
          Encrypted Authentication • Redrob AI Challenge 2026
        </p>
      </div>
    </div>
  );
}
