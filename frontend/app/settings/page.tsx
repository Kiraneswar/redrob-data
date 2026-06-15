"use client";
import React, { useState } from 'react';
import { 
  Settings, 
  Key, 
  ShieldCheck, 
  ToggleLeft, 
  ToggleRight,
  Save,
  CheckCircle2
} from 'lucide-react';

export default function SettingsPage() {
  const [geminiKey, setGeminiKey] = useState("");
  const [openaiKey, setOpenaiKey] = useState("");
  const [showSaved, setShowSaved] = useState(false);
  
  // Feature flags
  const [flags, setFlags] = useState({
    biasShield: true,
    fraudCheck: true,
    honeypotFilter: true,
    recruiterExplainability: true
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 3000);
  };

  const toggleFlag = (key: keyof typeof flags) => {
    setFlags(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 text-left">
      {/* Title */}
      <div className="flex items-center gap-3 border-b border-[#dfd7ca] pb-4">
        <Settings className="w-6 h-6 text-amber-600" />
        <div>
          <h2 className="text-xl font-bold text-stone-900">System Settings & Integrations</h2>
          <p className="text-xs text-stone-600">Configure core screening parameters, security filters, and AI provider keys</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Card 1: API Configuration */}
        <div className="glass-card p-6 border border-[#dfd7ca] bg-[#fdfbf7]/30 space-y-4">
          <h3 className="font-bold text-sm text-stone-850 flex items-center gap-2 border-b border-[#dfd7ca]/40 pb-2">
            <Key className="w-4 h-4 text-amber-600" />
            <span>AI Provider Integrations</span>
          </h3>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-800 block">Gemini API Key</label>
              <input 
                type="password" 
                placeholder="Enter Gemini API credential key..."
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#fdfbf7] border border-[#dfd7ca] rounded-lg text-xs text-stone-800 focus:outline-none focus:border-amber-700"
              />
              <span className="text-[10px] text-stone-500 block">Required to enable dynamic semantic candidate profile reasoning. If empty, local mocks are used.</span>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-800 block">OpenAI API Key (Optional)</label>
              <input 
                type="password" 
                placeholder="Enter OpenAI API credential key..."
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#fdfbf7] border border-[#dfd7ca] rounded-lg text-xs text-stone-800 focus:outline-none focus:border-amber-700"
              />
            </div>
          </div>
        </div>

        {/* Card 2: Security & Shield settings */}
        <div className="glass-card p-6 border border-[#dfd7ca] bg-[#fdfbf7]/30 space-y-4">
          <h3 className="font-bold text-sm text-stone-850 flex items-center gap-2 border-b border-[#dfd7ca]/40 pb-2">
            <ShieldCheck className="w-4 h-4 text-amber-600" />
            <span>Recruiting Shield & Filters</span>
          </h3>

          <div className="space-y-4">
            {[
              { key: 'biasShield', label: 'Demographic Bias Shield', desc: 'Anonymizes gender-identifiable and regional profile variables during screening.' },
              { key: 'fraudCheck', label: 'Resume Inconsistency Scanner', desc: 'Identifies impossible dates, overlapping employment gaps, and fake histories.' },
              { key: 'honeypotFilter', label: 'Honeypot Filter', desc: 'Automatically flags and discards trap candidates designed to bait keyword matching.' },
              { key: 'recruiterExplainability', label: 'Explainable AI Breakdown', desc: 'Generates detailed visual component score metrics and recency factors.' }
            ].map((flag) => {
              const active = flags[flag.key as keyof typeof flags];
              return (
                <div key={flag.key} className="flex justify-between items-center p-3 rounded-lg bg-[#fdfbf7]/40 border border-[#dfd7ca]/40">
                  <div className="space-y-0.5 max-w-[85%]">
                    <span className="font-bold text-xs text-stone-850 block">{flag.label}</span>
                    <span className="text-[10px] text-stone-500 leading-tight block">{flag.desc}</span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => toggleFlag(flag.key as keyof typeof flags)}
                    className="text-stone-600 hover:text-stone-900 transition-all"
                  >
                    {active ? (
                      <ToggleRight className="w-8 h-8 text-amber-700" />
                    ) : (
                      <ToggleLeft className="w-8 h-8" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions bar */}
        <div className="flex items-center gap-4 justify-end">
          {showSaved && (
            <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Configurations Saved Successfully</span>
            </div>
          )}
          <button
            type="submit"
            className="px-6 py-2.5 bg-amber-800 hover:bg-amber-700 text-stone-900 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-amber-700/15"
          >
            <Save className="w-4 h-4" />
            <span>Save System Configurations</span>
          </button>
        </div>

      </form>
    </div>
  );
}
