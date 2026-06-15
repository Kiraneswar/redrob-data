import json
import os
import random
from typing import List
from app.models import JobDescription, CandidateDetail, Education, Project, Experience, BehavioralSignals, ScoreBreakdown

CANDIDATES_PATH = "d:\\cdrive\\redrob\\[PUB] India_runs_data_and_ai_challenge\\[PUB] India_runs_data_and_ai_challenge\\India_runs_data_and_ai_challenge\\candidates.jsonl"

def load_real_job() -> JobDescription:
    # Use the real hackathon job description details
    return JobDescription(
        id="job-1",
        title="Senior AI Engineer — Founding Team",
        department="Engineering",
        location="Pune/Noida, India (Hybrid)",
        requirements="We're a Series A company building a new AI Engineering org from scratch. Seeking someone with deep technical depth in modern ML systems (embeddings, retrieval, ranking, LLMs, fine-tuning) and a scrappy product-engineering attitude. Must have production experience with embeddings-based retrieval systems, vector databases (Pinecone, FAISS, Milvus), and ranking evaluations (NDCG, MRR, MAP).",
        salary_range="₹25L - ₹45L",
        mandatory_skills=["Python", "Embeddings", "Vector Search", "Pinecone", "FAISS", "NLP", "Retrieval"],
        optional_skills=["LoRA", "QLoRA", "Fine-tuning LLMs", "Learning-to-Rank", "Kubernetes", "AWS"],
        seniority="Senior",
        experience_required=5.0
    )

def load_real_candidates(limit: int = 5000) -> List[CandidateDetail]:
    candidates = []
    
    if not os.path.exists(CANDIDATES_PATH):
        print(f"Candidates file not found at {CANDIDATES_PATH}. Database will start empty.")
        return []
        
    print(f"Loading first {limit} candidates from actual dataset for dashboard...")
    with open(CANDIDATES_PATH, "r", encoding="utf-8") as f:
        for idx, line in enumerate(f):
            if idx >= limit:
                break
            if not line.strip():
                continue
                
            raw = json.loads(line)
            profile = raw.get("profile", {})
            raw_history = raw.get("career_history", [])
            raw_edu = raw.get("education", [])
            raw_skills = raw.get("skills", [])
            signals = raw.get("redrob_signals", {})
            
            # Map education
            edu_list = []
            for e in raw_edu:
                tier_str = e.get("tier", "tier_4")
                tier_val = 1 if tier_str == "tier_1" else (2 if tier_str == "tier_2" else (3 if tier_str == "tier_3" else 4))
                
                # Strip out start_year / end_year or guess
                try:
                    start_yr = int(e.get("start_year", 2018))
                    end_yr = int(e.get("end_year", 2022))
                except Exception:
                    start_yr = 2018
                    end_yr = 2022
                    
                edu_list.append(
                    Education(
                        degree=e.get("degree", "B.Tech"),
                        school=e.get("institution", "Local College"),
                        grad_year=end_yr,
                        tier=tier_val
                    )
                )
                
            # Map career history
            exp_list = []
            for job in raw_history:
                try:
                    dur_yrs = float(job.get("duration_months", 12)) / 12.0
                except Exception:
                    dur_yrs = 1.0
                exp_list.append(
                    Experience(
                        company=job.get("company", "Company"),
                        role=job.get("title", "Software Engineer"),
                        duration_years=round(dur_yrs, 1),
                        description=job.get("description", "")
                    )
                )
                
            # Extract skills list
            skills_names = [s.get("name", "") for s in raw_skills]
            
            # Map projects (we can convert career descriptions into simulated projects for UI display)
            proj_list = []
            for j_idx, job in enumerate(raw_history[:2]):
                proj_list.append(
                    Project(
                        title=f"Platform Work at {job.get('company', 'Previous Org')}",
                        description=job.get("description", "Architected systems integration."),
                        technologies=skills_names[:3]
                    )
                )
                
            # Estimate behavioral signals from Redrob platform indicators
            comp_score = signals.get("profile_completeness_score", 80) / 100.0
            resp_rate = signals.get("recruiter_response_rate", 0.8)
            gh_act = signals.get("github_activity_score", 50)
            gh_score = gh_act / 100.0 if gh_act >= 0 else 0.5
            
            behavioral = BehavioralSignals(
                leadership=round(comp_score * 0.9, 2),
                collaboration=round(resp_rate * 0.95, 2),
                problem_solving=round(gh_score * 0.9, 2)
            )
            
            # Run simple local honeypot detection to populate UI fraud tags
            is_fraud = False
            fraud_indicators = []
            
            for s in raw_skills:
                if s.get("proficiency") == "expert" and s.get("duration_months", 0) == 0:
                    is_fraud = True
                    fraud_indicators.append(f"Expert skill '{s.get('name')}' claims 0 usage duration.")
                    break
                    
            for job in raw_history:
                start_str = job.get("start_date")
                dur_months = job.get("duration_months", 0)
                # Parse manually
                if start_str and len(start_str) == 10:
                    try:
                        start_yr = int(start_str[0:4])
                        # If started at Sarvam AI/Krutrim before 2023
                        comp = job.get("company", "")
                        if "Sarvam AI" in comp and start_yr < 2023:
                            is_fraud = True
                            fraud_indicators.append("Impossible timeline: started at Sarvam AI before founding.")
                        elif "Krutrim" in comp and start_yr < 2023:
                            is_fraud = True
                            fraud_indicators.append("Impossible timeline: started at Krutrim before founding.")
                    except Exception:
                        pass
                        
            fraud_val = 0.85 if is_fraud else 0.05
            
            candidates.append(
                CandidateDetail(
                    id=raw.get("candidate_id", f"CAND_{idx:07d}"),
                    name=profile.get("anonymized_name", "Anonymous Candidate"),
                    email=profile.get("anonymized_name", "Anonymous").lower().replace(" ", ".") + "@talentmind.ai",
                    phone="+91 99" + str(idx).zfill(8),
                    role=profile.get("current_title", "Software Engineer"),
                    skills=skills_names,
                    primary_skills=skills_names[:5],
                    secondary_skills=skills_names[5:10],
                    experience_years=profile.get("years_of_experience", 2.0),
                    education=edu_list,
                    projects=proj_list,
                    experience=exp_list,
                    behavioral_signals=behavioral,
                    match_score=0.0,
                    rank=0,
                    score_breakdown=ScoreBreakdown(
                        semantic_similarity=0.0, experience_match=0.0, project_relevance=0.0,
                        education_fit=0.0, behavioral_score=0.0, recruiter_preference=0.0, final_score=0.0
                    ),
                    why_candidate_fits="",
                    strengths=[],
                    missing_skills=[],
                    hiring_recommendation="",
                    interview_questions=[],
                    technical_depth="Determining after code analysis...",
                    risk_indicators=fraud_indicators,
                    fraud_indicators=fraud_indicators,
                    fraud_score=fraud_val,
                    interview_readiness=0.75 if not is_fraud else 0.2,
                    confidence_level="High" if not is_fraud else "Low"
                )
            )
            
    return candidates

# Instantiate databases in memory
jobs_db = [load_real_job()]
candidates_db = load_real_candidates(limit=5000)
print(f"Loaded {len(candidates_db)} active candidate records into API memory.")
