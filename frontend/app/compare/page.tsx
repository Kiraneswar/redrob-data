"use client";
import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { 
  ArrowLeft, 
  GitCompare, 
  Check, 
  X,
  AlertTriangle,
  Award,
  Sparkles
} from 'lucide-react';

interface Candidate {
  id: string;
  name: string;
  role: string;
  match_score: number;
  experience_years: number;
  skills: string[];
  education: Array<{ degree: string; school: string; grad_year: number; tier: number }>;
  behavioral_signals: { leadership: number; collaboration: number; problem_solving: number };
  fraud_score: number;
  strengths: string[];
}

function CompareContent() {
  const searchParams = useSearchParams();
  const idsParam = searchParams.get('ids') || "";
  
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [loading, setLoading] = useState(true);

  const skillsToCompare = ["Python", "Embeddings", "Vector Search", "Pinecone", "FAISS", "NLP", "Retrieval", "Evaluation"];

  useEffect(() => {
    async function loadComparison() {
      if (!idsParam) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch('http://127.0.0.1:8000/api/candidates/compare', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            candidate_ids: idsParam.split(','),
            job_id: 'job-1'
          })
        });
        const data = await res.json();
        
        // Map backend objects
        const mapped: Candidate[] = data.candidates.map((c: any) => ({
          id: c.id,
          name: c.name,
          role: c.role,
          match_score: c.match_score,
          experience_years: c.experience_years,
          skills: c.skills,
          education: c.education,
          behavioral_signals: c.behavioral_signals,
          fraud_score: c.fraud_score,
          strengths: c.strengths || []
        }));
        
        setCandidates(mapped);
        setAiAnalysis(data.ai_comparison);
      } catch (err) {
        console.error("Error fetching comparisons", err);
      } finally {
        setLoading(false);
      }
    }
    loadComparison();
  }, [idsParam]);

  if (loading) {
    return <div className="py-20 text-center text-stone-600 text-sm">Compiling comparative analysis matrix...</div>;
  }

  if (candidates.length === 0) {
    return (
      <div className="py-20 text-center text-stone-500 text-sm space-y-4">
        <p>No candidates selected for comparison.</p>
        <Link href="/candidates" className="text-amber-600 hover:underline text-xs">Back to Match Board</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link 
          href="/candidates"
          className="p-2 rounded-lg bg-[#fdfbf7] border border-[#dfd7ca] text-stone-600 hover:text-stone-850 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="text-left">
          <h2 className="text-2xl font-black text-stone-900">Compare Candidates</h2>
          <p className="text-xs text-stone-600">Side-by-side semantic alignment analysis</p>
        </div>
      </div>

      {/* Grid Comparison Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Core Comparisons Card (Left 3 cols) */}
        <div className="md:col-span-3 glass-card border border-[#dfd7ca] bg-[#fdfbf7]/30 p-6 space-y-6 overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-xs text-left">
            <thead>
              <tr className="border-b border-[#dfd7ca]">
                <th className="pb-4 font-bold text-stone-600 w-1/4">Evaluation Parameter</th>
                {candidates.map(c => (
                  <th key={c.id} className="pb-4 font-black text-stone-850 text-sm text-center">
                    {c.name}
                    <span className="text-[10px] text-stone-500 block font-normal">{c.id}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Match Score Row */}
              <tr className="border-b border-[#dfd7ca]/40">
                <td className="py-4 font-bold text-stone-800">Composite Match Score</td>
                {candidates.map(c => (
                  <td key={c.id} className="py-4 text-center">
                    <span className="text-lg font-black text-amber-600">{c.match_score}%</span>
                  </td>
                ))}
              </tr>

              {/* Exp Row */}
              <tr className="border-b border-[#dfd7ca]/40">
                <td className="py-4 font-bold text-stone-800">Years of Experience</td>
                {candidates.map(c => (
                  <td key={c.id} className="py-4 text-center text-stone-800 font-semibold">
                    {c.experience_years} years
                  </td>
                ))}
              </tr>

              {/* Education Row */}
              <tr className="border-b border-[#dfd7ca]/40">
                <td className="py-4 font-bold text-stone-800">Education Tier</td>
                {candidates.map(c => {
                  const bestEdu = c.education[0];
                  return (
                    <td key={c.id} className="py-4 text-center text-stone-800">
                      <span>{bestEdu ? `${bestEdu.degree} (${bestEdu.school})` : 'N/A'}</span>
                      <span className="block text-[9px] text-amber-600 font-semibold mt-1">Tier: {bestEdu ? bestEdu.tier : 'Unknown'}</span>
                    </td>
                  );
                })}
              </tr>

              {/* Behavioral Signals */}
              <tr className="border-b border-[#dfd7ca]/40">
                <td className="py-4 font-bold text-stone-800">Behavioral Score Index</td>
                {candidates.map(c => (
                  <td key={c.id} className="py-4 text-center text-stone-800">
                    <div className="flex flex-col gap-1 items-center">
                      <div className="flex justify-between w-24 text-[9px] text-stone-500">
                        <span>Lead:</span>
                        <span>{Math.round(c.behavioral_signals.leadership * 100)}%</span>
                      </div>
                      <div className="flex justify-between w-24 text-[9px] text-stone-500">
                        <span>Collab:</span>
                        <span>{Math.round(c.behavioral_signals.collaboration * 100)}%</span>
                      </div>
                      <div className="flex justify-between w-24 text-[9px] text-stone-500">
                        <span>Solve:</span>
                        <span>{Math.round(c.behavioral_signals.problem_solving * 100)}%</span>
                      </div>
                    </div>
                  </td>
                ))}
              </tr>

              {/* Risk Warnings */}
              <tr className="border-b border-[#dfd7ca]/40">
                <td className="py-4 font-bold text-stone-800">Timeline & Fraud Risk</td>
                {candidates.map(c => (
                  <td key={c.id} className="py-4 text-center">
                    {c.fraud_score > 0.5 ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[9px] font-bold">
                        <AlertTriangle className="w-3 h-3" />
                        <span>High Risk</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-bold">
                        <Check className="w-3 h-3" />
                        <span>Low Risk</span>
                      </span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Skills Heatmap Rows */}
              <tr>
                <td className="pt-6 pb-2 font-bold text-stone-600 uppercase tracking-wider text-[10px]">Skills Alignment Heatmap</td>
                {candidates.map(c => <td key={c.id} className="pt-6 pb-2"></td>)}
              </tr>
              {skillsToCompare.map(skill => (
                <tr key={skill} className="border-b border-[#dfd7ca]/10">
                  <td className="py-2.5 pl-4 text-stone-800 font-medium">{skill}</td>
                  {candidates.map(c => {
                    const hasSkill = c.skills.some(s => s.toLowerCase() === skill.toLowerCase());
                    return (
                      <td key={c.id} className="py-2.5 text-center">
                        <div className="flex justify-center">
                          {hasSkill ? (
                            <div className="w-6 h-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                              <Check className="w-3.5 h-3.5" />
                            </div>
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                              <X className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* AI Comparison Analysis (Right col) */}
        <div className="glass-card p-5 border border-[#dfd7ca] bg-[#fdfbf7]/30 space-y-4 text-left flex flex-col h-full min-h-[400px]">
          <h3 className="font-bold text-stone-850 text-sm flex items-center gap-2 border-b border-[#dfd7ca] pb-2">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>AI Recruiter Insights</span>
          </h3>
          <div className="flex-1 overflow-y-auto max-h-[500px] pr-1">
            {renderMarkdown(aiAnalysis)}
          </div>
          <div className="pt-2 border-t border-[#dfd7ca]/40 text-[9px] text-stone-500">
            Comparative analysis based on 100k data pools.
          </div>
        </div>

      </div>
    </div>
  );
}

function renderMarkdown(text: string) {
  if (!text) return null;

  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  let currentList: React.ReactNode[] = [];

  const parseInline = (str: string) => {
    const parts = str.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-semibold text-stone-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  const flushList = (key: string | number) => {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`list-${key}`} className="list-none pl-1 space-y-1.5 my-2">
          {currentList}
        </ul>
      );
      currentList = [];
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList(idx);
      return;
    }

    // Header 3 (###)
    if (trimmed.startsWith('### ')) {
      flushList(idx);
      elements.push(
        <h4 key={idx} className="text-xs font-black text-amber-600 uppercase tracking-wider mt-4 mb-2 first:mt-0 pb-1 border-b border-[#dfd7ca]/20">
          {parseInline(trimmed.slice(4))}
        </h4>
      );
      return;
    }

    // Header 2 (##)
    if (trimmed.startsWith('## ')) {
      flushList(idx);
      elements.push(
        <h3 key={idx} className="text-sm font-extrabold text-stone-900 mt-5 mb-2.5 first:mt-0">
          {parseInline(trimmed.slice(3))}
        </h3>
      );
      return;
    }

    // List item (- or *)
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      currentList.push(
        <li key={idx} className="flex items-start gap-1.5 leading-relaxed text-stone-800 text-xs">
          <span className="text-amber-600 mt-1 select-none font-bold text-[10px]">•</span>
          <span className="flex-1">{parseInline(trimmed.slice(2))}</span>
        </li>
      );
      return;
    }

    // Paragraph
    flushList(idx);
    elements.push(
      <p key={idx} className="text-stone-800 leading-relaxed text-xs my-2">
        {parseInline(trimmed)}
      </p>
    );
  });

  flushList('end');
  return <div className="space-y-1">{elements}</div>;
}

export default function ComparePage() {
  return (
    <Suspense fallback={
      <div className="w-full h-64 flex items-center justify-center text-stone-500 text-sm font-medium">
        Loading comparison matrix...
      </div>
    }>
      <CompareContent />
    </Suspense>
  );
}


