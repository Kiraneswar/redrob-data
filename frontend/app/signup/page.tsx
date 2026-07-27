"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Zap, 
  User, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  Building2, 
  ArrowRight, 
  ShieldCheck, 
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import GlassButton from '../../components/ui/GlassButton';
import GlassInput from '../../components/ui/GlassInput';
import ToastNotification from '../../components/ui/ToastNotification';
import ClayBadge from '../../components/ui/ClayBadge';

export default function SignupPage() {
  const router = useRouter();
  const { signup, isLoading, error, clearError } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('Recruiter Lead');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const calculatePasswordStrength = (pwd: string) => {
    if (!pwd) return { score: 0, label: '', color: '' };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 1) return { score: 25, label: 'Weak', color: 'bg-rose-500' };
    if (score === 2) return { score: 50, label: 'Fair', color: 'bg-amber-500' };
    if (score === 3) return { score: 75, label: 'Good', color: 'bg-emerald-500' };
    return { score: 100, label: 'Strong', color: 'bg-emerald-600' };
  };

  const strength = calculatePasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    clearError();

    if (!name.trim() || !email.trim() || !password.trim()) {
      setLocalError('Please complete all required fields.');
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters long.');
      return;
    }

    try {
      await signup({
        name: name.trim(),
        email: email.trim(),
        password: password.trim(),
        role,
        company: company.trim() || 'TalentMind Org',
      });
      router.push('/dashboard');
    } catch (err: any) {
      setLocalError(err.message || 'Registration failed. Please check your inputs.');
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#FAF6F0] text-stone-900 flex items-center justify-center p-4 md:p-8 relative overflow-hidden">
      {/* Background Atmosphere Lights */}
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-amber-700/10 blur-3xl pointer-events-none animate-pulse-glow"></div>
      <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none animate-pulse-glow"></div>

      {/* Auth Container Card */}
      <div className="w-full max-w-lg relative z-10">
        {/* Brand Logo Header */}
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
            Create your account & launch AI recruitment candidate matching
          </p>
        </div>

        {/* Morphic Card */}
        <div className="glass-card p-8 border border-white/80 shadow-2xl backdrop-blur-2xl relative overflow-hidden">
          {/* Top Decorative Line */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-700 via-amber-500 to-amber-800"></div>

          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-stone-900">Create New Account</h2>
              <p className="text-xs text-stone-500 mt-0.5">Join TalentMind AI Recruiting Platform</p>
            </div>
            <ClayBadge variant="emerald" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
              Secure Signup
            </ClayBadge>
          </div>

          {/* Toast Notification Error */}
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

          {/* Role Picker */}
          <div className="mb-6">
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-2">
              Select Your Hiring Role
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['Recruiter Lead', 'Hiring Manager', 'Talent Admin'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all border text-center ${
                    role === r
                      ? 'bg-amber-800 text-stone-900 border-amber-700 shadow-md shadow-amber-700/15'
                      : 'bg-white/60 text-stone-600 border-stone-300/50 hover:bg-white'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <GlassInput
                label="Full Name"
                type="text"
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                leftIcon={<User className="w-4 h-4" />}
                required
              />

              <GlassInput
                label="Organization / Company"
                type="text"
                placeholder="Acme Tech Org"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                leftIcon={<Building2 className="w-4 h-4" />}
              />
            </div>

            <GlassInput
              label="Work Email Address"
              type="email"
              placeholder="jane.doe@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="w-4 h-4" />}
              required
            />

            <div>
              <GlassInput
                label="Create Password"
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

              {/* Password Strength Indicator */}
              {password && (
                <div className="mt-2 space-y-1">
                  <div className="flex justify-between items-center text-[10px] font-semibold text-stone-500">
                    <span>Password Strength:</span>
                    <span className="font-bold">{strength.label}</span>
                  </div>
                  <div className="w-full h-1.5 bg-stone-200/80 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${strength.color}`}
                      style={{ width: `${strength.score}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="terms"
                required
                className="rounded border-stone-300 text-amber-800 focus:ring-amber-700"
              />
              <label htmlFor="terms" className="text-xs text-stone-600">
                I agree to the <span className="font-bold text-stone-800">Terms of Service</span> and <span className="font-bold text-stone-800">Privacy Policy</span>.
              </label>
            </div>

            <GlassButton
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full shadow-amber-700/25 mt-4"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Complete Registration & Enter
            </GlassButton>
          </form>

          {/* Bottom Login Link */}
          <div className="mt-6 text-center text-xs text-stone-600 pt-4 border-t border-stone-200/60">
            Already have an account?{' '}
            <Link href="/login" className="font-bold text-amber-800 hover:text-amber-900 hover:underline">
              Sign In Instead
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
