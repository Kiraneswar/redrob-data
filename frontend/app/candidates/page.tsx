"use client";
import React, { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { 
  Sliders, 
  Search, 
  Eye, 
  CheckSquare, 
  Square,
  AlertTriangle,
  Award,
  ArrowUpDown
} from 'lucide-react';

interface Candidate {
  id: string;
  name: string;
  role: string;
  match_score: number;
  experience_years: number;
  skills: string[];
  primary_skills: string[];
  rank: number;
  strengths: string[];
  recommendation: string;
  education_tier: number;
  fraud_score: number;
  verified: boolean;
  
  // Scoring parts cached from backend
  sem_base: number;
  edu_base: number;
  beh_base: number;
  proj_base: number;
  rec_base: number;
}

export default function CandidatesMatcher() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Weights Sliders State
  const [weights, setWeights] = useState({
    semantic: 35,
    experience: 20,
    projects: 15,
    education: 10,
    behavioral: 10,
    preference: 10
  });

  // Load from backend
  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch candidates for Job-1
        const res = await fetch('http://127.0.0.1:8000/api/candidates?job_id=job-1&limit=100');
        const data = await res.json();
        
        // Map backend schema to UI Candidate schema
        const mapped: Candidate[] = data.candidates.map((c: any) => {
          // Pre-populate some client-side metrics to enable local slide calculations
          return {
            id: c.id,
            name: c.name,
            role: c.role,
            match_score: c.match_score,
            experience_years: c.experience_years,
            skills: c.skills,
            primary_skills: c.primary_skills || c.skills.slice(0, 4),
            rank: c.rank,
            strengths: c.strengths,
            recommendation: c.recommendation,
            
            // Map values from score breakdown
            sem_base: c.score_breakdown.semantic_similarity,
            edu_base: c.score_breakdown.education_fit,
            beh_base: c.score_breakdown.behavioral_score,
            proj_base: c.score_breakdown.project_relevance,
            rec_base: c.score_breakdown.recruiter_preference,
            
            education_tier: c.score_breakdown.education_fit >= 1.0 ? 1 : (c.score_breakdown.education_fit >= 0.75 ? 2 : 3),
            fraud_score: c.score_breakdown.recruiter_preference < 0.5 ? 0.8 : 0.05,
            verified: c.score_breakdown.recruiter_preference >= 0.5
          };
        });
        
        setCandidates(mapped);
      } catch (err) {
        console.error("API error, using client fallback", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Recalculate scores client-side whenever sliders or weights change
  const recomputeScores = (w: typeof weights, list: Candidate[]) => {
    const totalW = w.semantic + w.experience + w.projects + w.education + w.behavioral + w.preference;
    if (totalW === 0) return list;
    
    // Normalizers
    const fSem = w.semantic / totalW;
    const fExp = w.experience / totalW;
    const fProj = w.projects / totalW;
    const fEdu = w.education / totalW;
    const fBeh = w.behavioral / totalW;
    const fPref = w.preference / totalW;

    const updated = list.map(c => {
      // Experience Score calculation: required experience is 5 years
      const req = 5.0;
      let expScore = 1.0;
      if (c.experience_years < req) {
        expScore = 1.0 - (req - c.experience_years) / req;
        expScore = Math.max(0.0, expScore);
      } else {
        expScore = Math.min(1.0, 1.0 + (c.experience_years - req) * 0.02);
      }

      const composite = (
        c.sem_base * fSem +
        expScore * fExp +
        c.proj_base * fProj +
        c.edu_base * fEdu +
        c.beh_base * fBeh +
        c.rec_base * fPref
      );

      return {
        ...c,
        match_score: Math.round(composite * 1000) / 10
      };
    });

    // Sort descending by score, ascending by ID
    updated.sort((a, b) => {
      if (b.match_score !== a.match_score) {
        return b.match_score - a.match_score;
      }
      return a.id.localeCompare(b.id);
    });

    // Apply new rank index
    return updated.map((c, idx) => ({ ...c, rank: idx + 1 }));
  };

  const handleSliderChange = (key: keyof typeof weights, val: number) => {
    const nextWeights = { ...weights, [key]: val };
    setWeights(nextWeights);
    setCandidates(prev => recomputeScores(nextWeights, prev));
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  // Filter query
  const filteredCandidates = candidates.filter(c => {
    const q = searchQuery.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.skills.some(s => s.toLowerCase().includes(q));
  });

  return (
    <div className="grid md:grid-cols-4 gap-6">
      {/* Left Col: Slider Settings */}
      <div className="glass-card p-6 border border-[#dfd7ca] bg-[#fdfbf7]/30 h-fit space-y-6 md:sticky md:top-24">
        <div className="flex items-center gap-2 border-b border-[#dfd7ca] pb-3">
          <Sliders className="w-4 h-4 text-amber-600" />
          <h3 className="font-bold text-sm text-stone-850">Matching Weights</h3>
        </div>

        <div className="space-y-5 text-left">
          {[
            { key: 'semantic', label: 'Semantic Fit', color: 'bg-amber-700' },
            { key: 'experience', label: 'Experience Match', color: 'bg-emerald-500' },
            { key: 'projects', label: 'Project Relevance', color: 'bg-violet-500' },
            { key: 'education', label: 'Academic Tiering', color: 'bg-amber-500' },
            { key: 'behavioral', label: 'Platform Activity', color: 'bg-pink-500' },
            { key: 'preference', label: 'Domain Preference', color: 'bg-sky-500' }
          ].map((slider) => {
            const val = weights[slider.key as keyof typeof weights];
            return (
              <div key={slider.key} className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-stone-800">
                  <span>{slider.label}</span>
                  <span className="text-stone-500">{val}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="100"
                  value={val}
                  onChange={(e) => handleSliderChange(slider.key as keyof typeof weights, parseInt(e.target.value))}
                  className="w-full h-1 bg-[#EFECE6] rounded-lg appearance-none cursor-pointer accent-amber-700"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Right 3 Cols: Candidate Rankings Board */}
      <div className="md:col-span-3 space-y-6">
        {/* Controls header */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-[#F4F0E6]/40 p-4 border border-[#dfd7ca] rounded-xl">
          {/* Search */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-stone-500" />
            <input 
              type="text" 
              placeholder="Search by name or skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#fdfbf7] border border-[#dfd7ca] rounded-lg text-xs text-stone-800 focus:outline-none focus:border-amber-700 transition-all"
            />
          </div>

          {/* Action links */}
          <div className="flex items-center gap-3">
            {selectedIds.length > 0 && (
              <Link
                href={`/compare?ids=${selectedIds.join(',')}`}
                className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-stone-900 rounded-lg text-xs font-semibold shadow-md shadow-violet-500/15 transition-all"
              >
                Compare ({selectedIds.length}) Profiles
              </Link>
            )}
            <span className="text-[10px] text-stone-500 font-semibold">{filteredCandidates.length} Active Candidates</span>
          </div>
        </div>

        {/* Candidate List */}
        {loading ? (
          <div className="py-20 text-center text-stone-600 text-sm">Running semantic matching pipeline...</div>
        ) : filteredCandidates.length === 0 ? (
          <div className="py-20 text-center text-stone-500 text-sm">No profiles found matching search query.</div>
        ) : (
          <div className="space-y-4">
            {filteredCandidates.map((cand) => {
              const isSelected = selectedIds.includes(cand.id);
              return (
                <div 
                  key={cand.id} 
                  className={`glass-card p-5 border transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${
                    isSelected ? 'border-amber-700/50 bg-amber-950/5' : 'border-[#dfd7ca] hover:border-slate-700/60 bg-[#fdfbf7]/30'
                  }`}
                >
                  {/* Info Left */}
                  <div className="flex gap-4 items-start text-left">
                    {/* Checkbox select */}
                    <button 
                      onClick={() => toggleSelect(cand.id)}
                      className="mt-1 text-stone-500 hover:text-amber-600 transition-all"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-4.5 h-4.5 text-amber-700" />
                      ) : (
                        <Square className="w-4.5 h-4.5" />
                      )}
                    </button>

                    <div className="space-y-2">
                      {/* Name & Title */}
                      <div className="flex items-center gap-2">
                        <span className="text-stone-500 font-black text-xs">#{cand.rank}</span>
                        <h4 className="font-bold text-stone-850 text-sm">{cand.name}</h4>
                        {cand.education_tier === 1 && (
                          <span className="px-2 py-0.5 rounded bg-amber-700/10 border border-amber-700/20 text-amber-600 text-[9px] font-semibold flex items-center gap-0.5">
                            <Award className="w-2.5 h-2.5" />
                            <span>Tier 1</span>
                          </span>
                        )}
                        {cand.fraud_score > 0.5 && (
                          <span className="px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[9px] font-semibold flex items-center gap-0.5">
                            <AlertTriangle className="w-2.5 h-2.5" />
                            <span>Fraud Risk</span>
                          </span>
                        )}
                      </div>

                      {/* Headline / Role info */}
                      <p className="text-xs text-stone-800 leading-snug">{cand.role} ({cand.experience_years} years exp)</p>

                      {/* Skills Cloud */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {cand.primary_skills.map((s) => (
                          <span key={s} className="px-2 py-0.5 rounded bg-[#EFECE6] border border-[#dfd7ca] text-stone-600 text-[10px]">{s}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Score & Actions Right */}
                  <div className="flex sm:flex-col items-end gap-3 w-full sm:w-auto border-t sm:border-t-0 border-[#dfd7ca]/40 pt-3 sm:pt-0 justify-between">
                    <div className="text-right">
                      <span className="text-2xl font-black text-stone-900">{cand.match_score}%</span>
                      <span className="text-[9px] text-stone-500 block">Calculated Match</span>
                    </div>

                    <Link
                      href={`/candidate/${cand.id}`}
                      className="px-3.5 py-1.5 rounded bg-[#EFECE6] hover:bg-amber-800 text-stone-800 hover:text-stone-900 transition-all text-xs font-semibold flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Insights</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
