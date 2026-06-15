"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  MapPin, 
  Award, 
  Briefcase, 
  Calendar,
  AlertTriangle,
  Send,
  MessageSquare,
  Sparkles,
  Play
} from 'lucide-react';

interface ScoreBreakdown {
  semantic_similarity: number;
  experience_match: number;
  project_relevance: number;
  education_fit: number;
  behavioral_score: number;
  recruiter_preference: number;
  final_score: number;
}

interface CandidateDetail {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  skills: string[];
  primary_skills: string[];
  secondary_skills: string[];
  experience_years: number;
  education: Array<{ degree: string; school: string; grad_year: number; tier: number }>;
  projects: Array<{ title: string; description: string; technologies: string[] }>;
  experience: Array<{ company: string; role: string; duration_years: number; description: string }>;
  behavioral_signals: { leadership: number; collaboration: number; problem_solving: number };
  match_score: number;
  rank: number;
  score_breakdown: ScoreBreakdown;
  why_candidate_fits: string;
  strengths: string[];
  missing_skills: string[];
  hiring_recommendation: string;
  interview_questions: string[];
  technical_depth: string;
  risk_indicators: string[];
  fraud_indicators: string[];
  fraud_score: number;
  interview_readiness: number;
  confidence_level: string;
}

export default function CandidateDetailPage() {
  const params = useParams();
  const candidateId = params.id as string;
  
  const [candidate, setCandidate] = useState<CandidateDetail | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Chat state
  const [chatMessage, setChatMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<Array<{ sender: string; text: string; timestamp: string }>>([
    { sender: 'ai', text: 'Ask me anything about this candidate. I can summarize their background, check timeline risks, or compare their skills.', timestamp: 'Just now' }
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch(`http://127.0.0.1:8000/api/candidates/${candidateId}?job_id=job-1`);
        const data = await res.json();
        setCandidate(data);
      } catch (err) {
        console.error("API error loading detail", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [candidateId]);

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || chatLoading || !candidate) return;

    const userMsg = { sender: 'user', text: chatMessage, timestamp: 'Just now' };
    setChatHistory(prev => [...prev, userMsg]);
    setChatMessage("");
    setChatLoading(true);

    try {
      const res = await fetch('http://127.0.0.1:8000/api/candidates/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: chatMessage,
          history: chatHistory.map(h => ({ sender: h.sender, text: h.text, timestamp: h.timestamp })),
          candidate_ids: [candidate.id]
        })
      });
      const data = await res.json();
      
      setChatHistory(prev => [...prev, {
        sender: 'ai',
        text: data.reply,
        timestamp: 'Just now'
      }]);
    } catch (err) {
      console.error(err);
      setChatHistory(prev => [...prev, {
        sender: 'ai',
        text: 'Sorry, I encountered an error communicating with the recruitment assistant.',
        timestamp: 'Just now'
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-stone-600 text-sm">Analyzing resume credentials...</div>;
  }

  if (!candidate) {
    return (
      <div className="py-20 text-center text-stone-500 text-sm space-y-4">
        <p>Candidate profile not found.</p>
        <Link href="/candidates" className="text-amber-600 hover:underline text-xs">Back to Match Board</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back button & header */}
      <div className="flex items-center gap-4">
        <Link 
          href="/candidates"
          className="p-2 rounded-lg bg-[#fdfbf7] border border-[#dfd7ca] text-stone-600 hover:text-stone-850 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="text-left">
          <h2 className="text-2xl font-black text-stone-900">{candidate.name}</h2>
          <p className="text-xs text-stone-600">{candidate.role} • Rank #{candidate.rank}</p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Main Resume & Insights */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Card 1: Candidate Overview Header */}
          <div className="glass-card p-6 border border-[#dfd7ca] bg-[#fdfbf7]/30 text-left space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="flex items-center gap-2 text-stone-800">
                <Mail className="w-4 h-4 text-amber-600" />
                <span>{candidate.email}</span>
              </div>
              <div className="flex items-center gap-2 text-stone-800">
                <Phone className="w-4 h-4 text-amber-600" />
                <span>{candidate.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-stone-800">
                <MapPin className="w-4 h-4 text-amber-600" />
                <span>Location Target</span>
              </div>
              <div className="flex items-center gap-2 text-stone-800">
                <Calendar className="w-4 h-4 text-amber-600" />
                <span>{candidate.experience_years} Years Exp</span>
              </div>
            </div>
            
            <div className="border-t border-[#dfd7ca]/50 pt-4 space-y-2">
              <h4 className="font-bold text-xs text-amber-600 uppercase tracking-wider">AI Recruiter Summary</h4>
              <p className="text-xs text-stone-800 leading-relaxed">{candidate.why_candidate_fits}</p>
            </div>
          </div>

          {/* Card 2: Explainable AI Breakdown */}
          <div className="glass-card p-6 border border-[#dfd7ca] bg-[#fdfbf7]/30 text-left space-y-6">
            <div className="flex justify-between items-center border-b border-[#dfd7ca] pb-3">
              <h3 className="font-bold text-sm text-stone-850">Explainable AI Match Breakdown</h3>
              <span className="text-[10px] text-amber-600 font-semibold px-2 py-0.5 rounded bg-amber-700/10 border border-amber-700/20">Confidence Level: {candidate.confidence_level}</span>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              {/* Left Column: Big Match Wheel */}
              <div className="flex flex-col items-center justify-center border-r border-[#dfd7ca]/50 pr-6">
                <div className="w-32 h-32 rounded-full border-8 border-amber-700/20 border-t-amber-700 flex flex-col items-center justify-center shadow-lg shadow-amber-700/5">
                  <span className="text-3xl font-black text-stone-900">{candidate.match_score}%</span>
                  <span className="text-[9px] text-stone-500 font-bold uppercase">Calculated</span>
                </div>
                <span className="text-[10px] text-stone-600 mt-4 text-center">Composite Score matches target JD requirements</span>
              </div>

              {/* Right Column: Component Bars */}
              <div className="space-y-3">
                {[
                  { label: 'Semantic Similarity', val: candidate.score_breakdown.semantic_similarity, color: 'bg-amber-700' },
                  { label: 'Experience Weight', val: candidate.score_breakdown.experience_match, color: 'bg-emerald-500' },
                  { label: 'Project Alignment', val: candidate.score_breakdown.project_relevance, color: 'bg-violet-500' },
                  { label: 'Academic Tiering', val: candidate.score_breakdown.education_fit, color: 'bg-amber-500' },
                  { label: 'Activity Index', val: candidate.score_breakdown.behavioral_score, color: 'bg-pink-500' },
                  { label: 'Recruiter Pref', val: candidate.score_breakdown.recruiter_preference, color: 'bg-sky-500' }
                ].map((item, idx) => (
                  <div key={idx} className="space-y-1 text-left text-xs">
                    <div className="flex justify-between text-stone-800 font-medium">
                      <span>{item.label}</span>
                      <span>{Math.round(item.val * 100)}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#EFECE6] rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${item.color}`} 
                        style={{ width: `${item.val * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 3: Experience & Timeline */}
          <div className="glass-card p-6 border border-[#dfd7ca] bg-[#fdfbf7]/30 text-left space-y-4">
            <h3 className="font-bold text-sm text-stone-850 flex items-center gap-2 border-b border-[#dfd7ca] pb-3">
              <Briefcase className="w-4 h-4 text-amber-600" />
              <span>Employment History & Timeline</span>
            </h3>

            <div className="space-y-6 pl-4 border-l border-[#dfd7ca]/50">
              {candidate.experience.map((exp, idx) => (
                <div key={idx} className="relative space-y-1">
                  <div className="absolute left-[-21px] top-1.5 w-2 h-2 rounded-full bg-amber-700 border-2 border-[#fdfbf7]"></div>
                  <h4 className="font-bold text-xs text-stone-850">{exp.role}</h4>
                  <p className="text-[10px] text-stone-600">{exp.company} • {exp.duration_years} Years</p>
                  <p className="text-xs text-stone-800 leading-relaxed">{exp.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Card 4: Academic Background */}
          <div className="glass-card p-6 border border-[#dfd7ca] bg-[#fdfbf7]/30 text-left space-y-4">
            <h3 className="font-bold text-sm text-stone-850 flex items-center gap-2 border-b border-[#dfd7ca] pb-3">
              <Award className="w-4 h-4 text-amber-600" />
              <span>Academic Details</span>
            </h3>

            <div className="space-y-4">
              {candidate.education.map((edu, idx) => (
                <div key={idx} className="flex justify-between items-start">
                  <div className="text-left space-y-1">
                    <h4 className="font-bold text-xs text-stone-850">{edu.degree} in {edu.school}</h4>
                    <p className="text-[10px] text-stone-500">Graduation Year: {edu.grad_year}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-semibold ${
                    edu.tier === 1 ? 'bg-amber-700/10 text-amber-600 border border-amber-700/20' : 'bg-slate-500/10 text-stone-600 border border-slate-500/20'
                  }`}>Tier {edu.tier}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Col: AI Interview Prep, Gaps & Chat */}
        <div className="space-y-6">
          
          {/* Section: Alerts & Gaps */}
          {(candidate.risk_indicators.length > 0 || candidate.missing_skills.length > 0) && (
            <div className="glass-card p-5 border border-rose-500/20 bg-rose-500/5 text-left space-y-3">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-xs border-b border-rose-500/10 pb-2">
                <AlertTriangle className="w-4 h-4" />
                <span>AI Risk & Gap Analysis</span>
              </div>
              
              {candidate.risk_indicators.length > 0 && (
                <div className="space-y-1 text-xs">
                  <span className="font-bold text-stone-800">Flagged Anomalies:</span>
                  <ul className="list-disc pl-4 text-stone-600 space-y-1">
                    {candidate.risk_indicators.map((risk, idx) => (
                      <li key={idx}>{risk}</li>
                    ))}
                  </ul>
                </div>
              )}

              {candidate.missing_skills.length > 0 && (
                <div className="space-y-1 text-xs">
                  <span className="font-bold text-stone-800">Required Skills Gap:</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {candidate.missing_skills.map((skill, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/20 text-[9px]">{skill}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Section: Suggested Interview Questions */}
          <div className="glass-card p-5 border border-[#dfd7ca] bg-[#fdfbf7]/30 text-left space-y-4">
            <h3 className="font-bold text-xs text-stone-850 border-b border-[#dfd7ca] pb-2">AI Suggested Interview Prompts</h3>
            <div className="space-y-3">
              {candidate.interview_questions.map((q, idx) => (
                <div key={idx} className="p-3 rounded bg-[#fdfbf7] border border-[#dfd7ca]/50 text-xs text-stone-800 flex items-start gap-2">
                  <span className="font-bold text-amber-600 mt-0.5">{idx+1}.</span>
                  <span>{q}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Chatbot interface */}
          <div className="glass-card border border-[#dfd7ca] bg-[#F4F0E6]/80 flex flex-col h-[400px]">
            {/* Header */}
            <div className="p-3 border-b border-[#dfd7ca] flex items-center gap-2 bg-[#fdfbf7]">
              <MessageSquare className="w-4 h-4 text-amber-600" />
              <span className="font-bold text-xs text-stone-850">AI Candidate Chatbot</span>
            </div>

            {/* Chat Body */}
            <div className="flex-1 p-3 overflow-y-auto space-y-3 text-left">
              {chatHistory.map((h, idx) => (
                <div 
                  key={idx} 
                  className={`flex flex-col max-w-[85%] rounded-lg p-2.5 text-xs ${
                    h.sender === 'user' 
                      ? 'bg-amber-800/15 text-amber-500 border border-amber-700/20 ml-auto' 
                      : 'bg-[#fdfbf7] border border-[#dfd7ca] mr-auto text-stone-800'
                  }`}
                >
                  <div className="leading-relaxed">
                    {renderMarkdown(h.text)}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="bg-[#fdfbf7] border border-[#dfd7ca] rounded-lg p-2.5 text-xs text-stone-500 mr-auto flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-600" />
                  <span>AI Recruiter thinking...</span>
                </div>
              )}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendChat} className="p-2 border-t border-[#dfd7ca] flex gap-2 bg-[#fdfbf7]">
              <input 
                type="text" 
                placeholder="Ask about this candidate..."
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                className="flex-1 px-3 py-2 bg-[#FAF8F5] border border-[#dfd7ca] rounded-lg text-xs text-stone-800 focus:outline-none focus:border-amber-700"
              />
              <button 
                type="submit"
                disabled={chatLoading}
                className="p-2 rounded-lg bg-amber-800 text-stone-900 hover:bg-amber-700 transition-all shadow-md shadow-amber-700/10 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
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

