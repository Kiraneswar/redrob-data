"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  FileText, 
  MapPin, 
  Briefcase, 
  Calendar,
  Layers,
  ArrowRight,
  Plus,
  Compass,
  AlertCircle
} from 'lucide-react';


interface JobDescription {
  id: string;
  title: string;
  department: string;
  location: string;
  requirements: string;
  salary_range: string;
  mandatory_skills: string[];
  optional_skills: string[];
  seniority: string;
  experience_required: number;
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<JobDescription[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form state
  const [title, setTitle] = useState("");
  const [dept, setDept] = useState("");
  const [loc, setLoc] = useState("");
  const [reqs, setReqs] = useState("");
  const [mandSkills, setMandSkills] = useState("");
  const [optSkills, setOptSkills] = useState("");
  const [expReq, setExpReq] = useState("3.0");
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    async function loadJobs() {
      try {
        const res = await fetch('http://127.0.0.1:8000/api/jobs');
        const data = await res.json();
        setJobs(data);
      } catch (err) {
        console.error("Error loading jobs list", err);
      } finally {
        setLoading(false);
      }
    }
    loadJobs();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !dept || !loc || !reqs || submitting) return;

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("department", dept);
      formData.append("location", loc);
      formData.append("requirements", reqs);
      formData.append("mandatory_skills", mandSkills);
      formData.append("optional_skills", optSkills);
      formData.append("experience_required", expReq);

      const res = await fetch('http://127.0.0.1:8000/api/jobs', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      
      setJobs(prev => [data, ...prev]);
      
      // Clear form
      setTitle("");
      setDept("");
      setLoc("");
      setReqs("");
      setMandSkills("");
      setOptSkills("");
      setExpReq("3.0");
      
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid md:grid-cols-3 gap-6 text-left">
      
      {/* Left 2 Cols: Active Job Profiles */}
      <div className="md:col-span-2 space-y-6">
        <div className="flex justify-between items-center border-b border-[#dfd7ca] pb-3">
          <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-amber-600" />
            <span>Active Job Profiles</span>
          </h2>
          <span className="text-[10px] text-stone-500 font-semibold">{jobs.length} open roles</span>
        </div>

        {loading ? (
          <div className="py-20 text-center text-stone-600 text-sm">Loading job records...</div>
        ) : jobs.length === 0 ? (
          <div className="py-20 text-center text-stone-500 text-sm">No active job profiles found.</div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job) => (
              <div key={job.id} className="glass-card p-5 border border-[#dfd7ca] bg-[#fdfbf7]/30 space-y-4">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <h3 className="font-bold text-stone-850 text-sm">{job.title}</h3>
                    <p className="text-[10px] text-stone-500">{job.department} • {job.location}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-amber-700/10 border border-amber-700/20 text-amber-600 text-[9px] font-semibold">{job.seniority} Level</span>
                </div>

                <p className="text-xs text-stone-600 leading-relaxed max-h-20 overflow-y-auto">{job.requirements}</p>

                {/* Skills cloud */}
                <div className="space-y-2 border-t border-[#dfd7ca]/40 pt-3 text-xs">
                  <div className="flex gap-4">
                    <div className="space-y-1 w-1/2">
                      <span className="font-bold text-[10px] text-emerald-400 uppercase tracking-wider">Mandatory Skills:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {job.mandatory_skills.map(s => (
                          <span key={s} className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px]">{s}</span>
                        ))}
                      </div>
                    </div>
                    {job.optional_skills.length > 0 && (
                      <div className="space-y-1 w-1/2">
                        <span className="font-bold text-[10px] text-amber-600 uppercase tracking-wider">Nice-to-Have Skills:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {job.optional_skills.map(s => (
                            <span key={s} className="px-2 py-0.5 rounded bg-amber-700/10 border border-amber-700/20 text-amber-600 text-[9px]">{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Foot actions */}
                <div className="flex justify-between items-center pt-2 border-t border-[#dfd7ca]/10 text-xs">
                  <span className="text-[10px] text-stone-500">Exp required: <span className="font-bold text-stone-800">{job.experience_required} yrs</span></span>
                  <Link 
                    href={`/candidates?job_id=${job.id}`}
                    className="text-amber-600 hover:text-amber-500 transition-all font-semibold flex items-center gap-1 text-[10px] uppercase tracking-wider"
                  >
                    <span>Analyze Match Results</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right Col: Add New JD Analyzer */}
      <div className="glass-card p-6 border border-[#dfd7ca] bg-[#fdfbf7]/30 h-fit space-y-6 md:sticky md:top-24">
        <div className="flex items-center gap-2 border-b border-[#dfd7ca] pb-3">
          <Compass className="w-4 h-4 text-amber-600" />
          <h3 className="font-bold text-sm text-stone-850">Parse New Position</h3>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {showSuccess && (
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-semibold flex items-center gap-1.5">
              <CheckCircleIcon />
              <span>Position successfully parsed and matching active.</span>
            </div>
          )}

          <div className="space-y-1">
            <label className="font-semibold text-stone-800">Job Title</label>
            <input 
              type="text" 
              placeholder="e.g., Senior AI Architect"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 bg-[#fdfbf7] border border-[#dfd7ca] rounded-lg text-stone-800 focus:outline-none focus:border-amber-700"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-stone-800">Department</label>
              <input 
                type="text" 
                placeholder="e.g., AI Research"
                value={dept}
                onChange={(e) => setDept(e.target.value)}
                className="w-full px-3 py-2 bg-[#fdfbf7] border border-[#dfd7ca] rounded-lg text-stone-800 focus:outline-none focus:border-amber-700"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-stone-800">Location</label>
              <input 
                type="text" 
                placeholder="e.g., Noida (Hybrid)"
                value={loc}
                onChange={(e) => setLoc(e.target.value)}
                className="w-full px-3 py-2 bg-[#fdfbf7] border border-[#dfd7ca] rounded-lg text-stone-800 focus:outline-none focus:border-amber-700"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-stone-800">Years Experience Required</label>
            <input 
              type="number" 
              step="0.5"
              placeholder="e.g. 5"
              value={expReq}
              onChange={(e) => setExpReq(e.target.value)}
              className="w-full px-3 py-2 bg-[#fdfbf7] border border-[#dfd7ca] rounded-lg text-stone-800 focus:outline-none focus:border-amber-700"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-stone-800">Full Job Description Text</label>
            <textarea 
              rows={4}
              placeholder="Copy-paste the complete job requirements here..."
              value={reqs}
              onChange={(e) => setReqs(e.target.value)}
              className="w-full px-3 py-2 bg-[#fdfbf7] border border-[#dfd7ca] rounded-lg text-stone-800 focus:outline-none focus:border-amber-700 resize-none"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-stone-800">Mandatory Skills (Comma separated)</label>
            <input 
              type="text" 
              placeholder="e.g. Python, NLP, PyTorch"
              value={mandSkills}
              onChange={(e) => setMandSkills(e.target.value)}
              className="w-full px-3 py-2 bg-[#fdfbf7] border border-[#dfd7ca] rounded-lg text-stone-800 focus:outline-none focus:border-amber-700"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-stone-800">Nice-to-Have Skills (Comma separated)</label>
            <input 
              type="text" 
              placeholder="e.g. Docker, Kubernetes"
              value={optSkills}
              onChange={(e) => setOptSkills(e.target.value)}
              className="w-full px-3 py-2 bg-[#fdfbf7] border border-[#dfd7ca] rounded-lg text-stone-800 focus:outline-none focus:border-amber-700"
            />
          </div>

          <button 
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-amber-800 hover:bg-amber-700 text-stone-900 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-amber-700/10 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>{submitting ? 'Parsing...' : 'Analyze Job Description'}</span>
          </button>
        </form>
      </div>

    </div>
  );
}

function CheckCircleIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
