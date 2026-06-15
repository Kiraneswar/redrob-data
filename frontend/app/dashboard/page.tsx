"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Users, 
  ShieldAlert, 
  Percent, 
  Activity, 
  ArrowRight,
  Briefcase,
  Layers,
  Sparkles
} from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    total: 100000,
    honeypots: 136,
    valid: 36422,
    avgMatch: 58.4
  });

  const openJobs = [
    { id: 'job-1', title: 'Senior AI Engineer — Founding Team', dept: 'Engineering', loc: 'Pune/Noida', exp: '5-9 yrs', count: 100 },
    { id: 'job-2', title: 'Lead Backend Engineer (Go & Microservices)', dept: 'Infrastructure', loc: 'Noida', exp: '6+ yrs', count: 48 },
    { id: 'job-3', title: 'Frontend Developer (React / Next.js)', dept: 'UX Engineering', loc: 'Remote', exp: '3+ yrs', count: 72 }
  ];

  const logs = [
    { time: '10 mins ago', type: 'shield', text: 'Blocked Candidate CAND_0007353: Calendar start date/duration mismatch.' },
    { time: '20 mins ago', type: 'index', text: 'TF-IDF semantic index rebuilt successfully (min_df=2, 100k entries).' },
    { time: '35 mins ago', type: 'match', text: 'Ranked Aarav Trivedi (CAND_0018499) as #1 fit for Founding Senior AI Engineer.' },
    { time: '1 hour ago', type: 'shield', text: 'Shielded 96 startup anomaly honeypots claiming pre-founding tenures.' },
    { time: '2 hours ago', type: 'filter', text: 'Excluded 57,278 non-technical profiles claiming AI capabilities.' }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="glass-card p-6 bg-gradient-to-r from-indigo-900/10 to-indigo-950/20 border border-amber-700/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-stone-900 mb-1 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-600" />
            <span>Recruiting Intelligence Portal Active</span>
          </h2>
          <p className="text-xs text-stone-600">Semantic evaluation and behavioral matching calculations are synchronized with your local dataset.</p>
        </div>
        <Link 
          href="/candidates"
          className="px-4 py-2 bg-amber-800 hover:bg-amber-700 text-stone-900 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-amber-700/15"
        >
          <span>Open Matching Board</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { title: 'Total Candidates', value: stats.total.toLocaleString(), desc: 'Unpacked pool', icon: Users, color: 'text-amber-600' },
          { title: 'Honeypots Shielded', value: stats.honeypots, desc: 'Impossible profiles', icon: ShieldAlert, color: 'text-rose-400' },
          { title: 'Screened & Valid', value: stats.valid.toLocaleString(), desc: 'Passed filters', icon: Layers, color: 'text-emerald-400' },
          { title: 'Average Fit Match', value: `${stats.avgMatch}%`, desc: 'Overall relevance', icon: Percent, color: 'text-amber-400' }
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="glass-card p-5 border border-[#dfd7ca] flex flex-col justify-between h-32 bg-[#fdfbf7]/50">
              <div className="flex justify-between items-start">
                <span className="text-xs font-medium text-stone-600">{stat.title}</span>
                <Icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <div className="mt-2">
                <h3 className="text-2xl font-black text-stone-900 leading-none">{stat.value}</h3>
                <span className="text-[10px] text-stone-500 mt-1 block">{stat.desc}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Split */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Left 2 Cols: Open Jobs */}
        <div className="md:col-span-2 glass-card p-6 border border-[#dfd7ca] bg-[#fdfbf7]/30 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-stone-850 text-sm flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-amber-600" />
              <span>Active Open Positions</span>
            </h3>
            <span className="text-[10px] text-stone-500">Auto-analyzing incoming files</span>
          </div>

          <div className="space-y-3">
            {openJobs.map((job) => (
              <div key={job.id} className="p-4 rounded-lg bg-[#fdfbf7] border border-[#dfd7ca]/50 hover:border-slate-700/60 transition-all flex justify-between items-center">
                <div className="space-y-1 text-left">
                  <h4 className="font-semibold text-xs text-stone-850">{job.title}</h4>
                  <p className="text-[10px] text-stone-500">{job.dept} • {job.loc} • {job.exp}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="font-bold text-xs text-amber-600">{job.count}</span>
                    <span className="text-[9px] text-stone-500 block">Matches</span>
                  </div>
                  <Link 
                    href={`/candidates?job_id=${job.id}`}
                    className="p-1.5 rounded bg-[#EFECE6] hover:bg-amber-800 hover:text-stone-900 text-stone-600 transition-all"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Col: Platform Timeline */}
        <div className="glass-card p-6 border border-[#dfd7ca] bg-[#fdfbf7]/30 space-y-6 flex flex-col">
          <h3 className="font-bold text-stone-850 text-sm flex items-center gap-2">
            <Activity className="w-4 h-4 text-amber-600" />
            <span>Platform Activity log</span>
          </h3>

          <div className="flex-1 space-y-4">
            {logs.map((log, idx) => (
              <div key={idx} className="flex gap-3 text-left">
                <div className="relative mt-1">
                  <div className={`w-2 h-2 rounded-full ${
                    log.type === 'shield' ? 'bg-rose-500' :
                    log.type === 'index' ? 'bg-amber-700' :
                    log.type === 'match' ? 'bg-emerald-500' :
                    'bg-slate-500'
                  }`}></div>
                  {idx < logs.length - 1 && <div className="absolute top-2 left-[3px] bottom-[-20px] w-[1px] bg-[#dfd7ca]"></div>}
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs text-stone-800 leading-tight">{log.text}</p>
                  <span className="text-[9px] text-stone-500">{log.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
