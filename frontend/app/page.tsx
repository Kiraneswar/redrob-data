"use client";
import React from 'react';
import Link from 'next/link';
import { 
  Zap, 
  ShieldCheck, 
  Cpu, 
  UserCheck, 
  ArrowRight,
  TrendingUp,
  BrainCircuit,
  Binary
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="w-full bg-[#FAF8F5] text-stone-900 min-h-screen relative overflow-hidden flex flex-col">
      {/* Background Decorative Glows */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-indigo-900/10 blur-[150px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-amber-800/5 blur-[150px] pointer-events-none"></div>

      {/* Header / Navbar */}
      <header className="max-w-7xl mx-auto w-full px-6 h-20 flex items-center justify-between border-b border-[#dfd7ca]/30">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-800 flex items-center justify-center shadow-lg shadow-amber-700/20">
            <Zap className="w-5.5 h-5.5 text-stone-900" />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-stone-900">TalentMind <span className="text-amber-600">AI</span></span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-700 hover:text-stone-900 hover:bg-stone-200/50 transition-all"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-amber-800 hover:bg-amber-700 text-stone-900 transition-all shadow-lg shadow-amber-700/15 flex items-center gap-1.5"
          >
            <span>Create Account</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto w-full px-6 pt-20 pb-16 flex flex-col items-center text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-700/10 border border-amber-700/20 text-amber-800 text-xs font-semibold mb-6">
          <BrainCircuit className="w-3.5 h-3.5" />
          <span>Semantic Match Engine v1.0 Live</span>
        </div>
        
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight max-w-4xl text-stone-900 leading-[1.15] mb-6">
          AI Recruitment That Understands <br />
          <span className="text-gradient">Talent Beyond Keywords</span>
        </h1>
        
        <p className="text-stone-600 text-lg md:text-xl max-w-2xl mb-10 leading-relaxed">
          Skip keyword-stuffer traps and honeypots. Identify perfect candidate alignments, verify behavioural signals, and screen like a senior recruiter.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
          <Link 
            href="/signup"
            className="px-8 py-3.5 rounded-xl font-bold bg-amber-800 hover:bg-amber-700 text-stone-900 transition-all shadow-lg shadow-amber-700/20 flex items-center gap-2 hover:translate-y-[-1px]"
          >
            <span>Get Started — Sign Up Free</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link 
            href="/login"
            className="px-6 py-3.5 rounded-xl font-semibold bg-white/70 hover:bg-white text-stone-850 border border-stone-300/70 transition-all shadow-sm"
          >
            <span>Sign In to Platform</span>
          </Link>
        </div>

        {/* Floating Mockup Preview */}
        <div className="w-full max-w-5xl rounded-xl border border-[#dfd7ca] p-3 bg-slate-900/50 backdrop-blur-sm shadow-2xl relative">
          <div className="absolute inset-0 bg-gradient-to-t from-[#FAF8F5] via-transparent to-transparent z-10"></div>
          <div className="bg-[#fdfbf7] rounded-lg border border-[#dfd7ca] overflow-hidden aspect-video flex flex-col">
            {/* Header Mockup */}
            <div className="h-10 border-b border-[#dfd7ca] px-4 flex items-center gap-2 bg-[#080d19]">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500/50"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/50"></div>
              <div className="h-5 w-40 bg-[#dfd7ca]/40 rounded ml-4"></div>
            </div>
            {/* Screen Mockup */}
            <div className="flex-1 flex p-4 gap-4 bg-[#070a13]">
              <div className="w-1/4 border border-[#dfd7ca]/40 rounded-lg p-3 bg-[#fdfbf7]/80 space-y-3">
                <div className="h-4 w-3/4 bg-[#dfd7ca] rounded"></div>
                <div className="h-8 w-full bg-[#dfd7ca]/50 rounded"></div>
                <div className="h-8 w-full bg-[#dfd7ca]/50 rounded"></div>
                <div className="h-8 w-full bg-amber-700/10 border border-amber-700/20 rounded"></div>
              </div>
              <div className="flex-1 border border-[#dfd7ca]/40 rounded-lg p-4 bg-[#fdfbf7]/80 flex flex-col justify-between">
                <div className="flex justify-between items-center">
                  <div className="space-y-2">
                    <div className="h-5 w-48 bg-[#dfd7ca] rounded"></div>
                    <div className="h-3.5 w-32 bg-[#dfd7ca]/60 rounded"></div>
                  </div>
                  <div className="w-12 h-12 rounded-full border-4 border-amber-700/20 border-t-amber-700 flex items-center justify-center font-bold text-xs text-amber-600">94%</div>
                </div>
                <div className="h-28 w-full bg-[#dfd7ca]/30 rounded p-3 text-left space-y-2">
                  <div className="h-3 w-1/4 bg-[#dfd7ca]/80 rounded"></div>
                  <div className="h-3 w-full bg-[#dfd7ca]/50 rounded"></div>
                  <div className="h-3 w-5/6 bg-[#dfd7ca]/50 rounded"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Section */}
      <section className="bg-[#fdfbf7]/50 border-y border-[#dfd7ca]/40 py-16 relative z-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { metric: "100k", label: "Candidates Indexed" },
            { metric: "136", label: "Honeypots Screened" },
            { metric: "96.4%", label: "Matching Accuracy" },
            { metric: "< 5s", label: "Ranking Latency" }
          ].map((item, idx) => (
            <div key={idx} className="text-center">
              <p className="text-4xl md:text-5xl font-black text-amber-600 mb-2">{item.metric}</p>
              <p className="text-stone-600 text-xs md:text-sm uppercase tracking-wider font-semibold">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto w-full px-6 py-24 relative z-10">
        <h2 className="text-3xl font-bold text-center text-stone-900 mb-16">Platform Core Offerings</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              title: "Hybrid Match Engine",
              desc: "Combines semantic text similarity vectors with experience matching and academic tiering calculations.",
              icon: Cpu
            },
            {
              title: "Behavioral Availability",
              desc: "Factors in communication rates, last active times, notice periods, and candidate relocation choices.",
              icon: UserCheck
            },
            {
              title: "Honeypot Shield",
              desc: "Excludes candidates with timeline irregularities or impossible skills. Discards fake profiles.",
              icon: ShieldCheck
            }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="glass-card glass-card-hover p-8 text-left border border-[#dfd7ca]/50 bg-[#fdfbf7]/40">
                <div className="w-12 h-12 rounded-xl bg-amber-700/10 border border-amber-700/20 flex items-center justify-center text-amber-600 mb-6">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-stone-850">{item.title}</h3>
                <p className="text-stone-600 text-sm leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 text-center text-stone-500 text-xs border-t border-[#dfd7ca]/20">
        <p>© 2026 TalentMind AI. Handcrafted for Redrob Hackathon. All rights reserved.</p>
      </footer>
    </div>
  );
}
