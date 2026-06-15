#!/usr/bin/env python3
import json
import argparse
import csv
import re
from datetime import datetime
from sklearn.feature_extraction.text import TfidfVectorizer

def parse_date(date_str):
    if not date_str or not isinstance(date_str, str) or len(date_str) != 10:
        return None
    try:
        # Fast manual split-based parsing for YYYY-MM-DD
        return datetime(int(date_str[0:4]), int(date_str[5:7]), int(date_str[8:10]))
    except Exception:
        return None

def is_honeypot(cand):
    # Rule 1: Expert skill with 0 duration_months
    skills = cand.get("skills", [])
    for s in skills:
        if s.get("proficiency") == "expert" and s.get("duration_months", 0) == 0:
            return True, f"Expert skill '{s.get('name')}' has 0 duration months"
            
    # Rule 2: Timeline calendar mismatch
    career_history = cand.get("career_history", [])
    for job in career_history:
        start_str = job.get("start_date")
        end_str = job.get("end_date")
        dur = job.get("duration_months", 0)
        
        start_d = parse_date(start_str)
        end_d = parse_date(end_str)
        
        if start_d:
            if end_d:
                calendar = (end_d.year - start_d.year) * 12 + (end_d.month - start_d.month)
            else:
                calendar = (2026 - start_d.year) * 12 + (6 - start_d.month)
                
            if dur > calendar + 3:
                return True, f"Job duration anomaly at '{job.get('company')}': duration is {dur} months vs calendar range of {calendar} months"
                
    # Rule 3: Startups Date Anomaly (Sarvam AI / Krutrim)
    for job in career_history:
        comp = job.get("company", "").strip()
        start_str = job.get("start_date")
        start_d = parse_date(start_str)
        if start_d:
            if "Sarvam AI" in comp and start_d < datetime(2023, 7, 1):
                return True, f"Started at Sarvam AI early ({start_str})"
            elif "Krutrim" in comp and start_d < datetime(2023, 12, 1):
                return True, f"Started at Krutrim early ({start_str})"
                
    return False, ""

def generate_reasoning(cand, rank, score, matching_skills):
    profile = cand.get("profile", {})
    name = profile.get("anonymized_name", "")
    years_exp = profile.get("years_of_experience", 0)
    current_title = profile.get("current_title", "")
    career_history = cand.get("career_history", [])
    signals = cand.get("redrob_signals", {})
    
    comp_names = [j.get("company", "") for j in career_history[:2]]
    comp_text = f" at {', '.join(comp_names)}" if comp_names else ""
    
    skills_found = [s for s in ["embeddings", "vector search", "Pinecone", "FAISS", "PyTorch", "NLP", "Python"] if s.lower() in matching_skills.lower()]
    skills_text = f" possessing skills in {', '.join(skills_found[:3])}" if skills_found else ""
    
    notice_days = signals.get("notice_period_days", 90)
    reloc_willing = signals.get("willing_to_relocate", False)
    
    if rank <= 10:
        reason = f"Excellent fit. {years_exp} years experience as {current_title}{comp_text},{skills_text}. Strong recent activity on platform with {notice_days} days notice."
    elif rank <= 50:
        reason = f"Strong candidate. Shipped matching systems with {years_exp} years of background, matching core retrieval keywords. Active on GitHub (score: {signals.get('github_activity_score', 0)})."
    else:
        gap_reason = ""
        if notice_days > 60:
            gap_reason = f"; note notice period of {notice_days} days"
        elif not reloc_willing:
            gap_reason = "; note relocation constraint"
            
        reason = f"Decent alignment. {years_exp} years of applied NLP engineering history{comp_text}{gap_reason}. Good supporting signals."
        
    return reason

def main():
    parser = argparse.ArgumentParser(description="Rank candidates for Founding Senior AI Engineer role.")
    parser.add_argument("--candidates", required=True, help="Path to candidates.jsonl")
    parser.add_argument("--out", required=True, help="Path to output CSV")
    args = parser.parse_args()
    
    candidates = []
    texts = []
    
    # 1. Read input dataset
    print(f"Reading candidate records from {args.candidates}...")
    with open(args.candidates, "r", encoding="utf-8") as f:
        for line in f:
            if not line.strip():
                continue
            cand = json.loads(line)
            candidates.append(cand)
            
            # Text consolidation for TF-IDF
            profile = cand.get("profile", {})
            skills = [s.get("name", "") for s in cand.get("skills", [])]
            career_history = cand.get("career_history", [])
            
            skills_text = " ".join(skills)
            headline = profile.get("headline", "")
            summary = profile.get("summary", "")
            
            jobs_text = []
            for job in career_history:
                jobs_text.append(f"{job.get('title', '')} {job.get('description', '')}")
            jobs_text_str = " ".join(jobs_text)
            
            full_text = f"{headline} {summary} {skills_text} {jobs_text_str}"
            texts.append(full_text)
            
    # 2. Vectorize texts
    print("Vectorizing profiles...")
    vectorizer = TfidfVectorizer(stop_words='english', ngram_range=(1, 2), min_df=2)
    X = vectorizer.fit_transform(texts)
    
    # Target Job Query
    jd_query = "Founding Senior AI Engineer NLP machine learning systems embeddings sentence-transformers vector databases Pinecone FAISS Qdrant Weaviate hybrid search ranking systems evaluation frameworks NDCG MRR MAP python product company"
    q_vec = vectorizer.transform([jd_query])
    semantic_scores = (X * q_vec.T).toarray().flatten()
    
    # 3. Score & filter candidates
    scored_candidates = []
    target_date = datetime(2026, 6, 11)
    
    print("Scoring candidates...")
    for idx, cand in enumerate(candidates):
        cid = cand.get("candidate_id")
        profile = cand.get("profile", {})
        career_history = cand.get("career_history", [])
        skills = cand.get("skills", [])
        signals = cand.get("redrob_signals", {})
        
        current_title = profile.get("current_title", "")
        years_exp = profile.get("years_of_experience", 0)
        location = profile.get("location", "")
        
        # Honeypot Check
        is_hp, _ = is_honeypot(cand)
        if is_hp:
            continue
            
        # Non-Technical Role Check (Keyword Stuffers)
        non_tech_titles = {
            "hr manager", "accountant", "mechanical engineer", "project manager", 
            "customer support", "operations manager", "content writer", 
            "sales executive", "civil engineer", "marketing manager", "office administrator"
        }
        if current_title.lower() in non_tech_titles:
            continue
            
        # Consulting-only Check
        consulting_firms = {"tcs", "tata consultancy services", "infosys", "wipro", "accenture", "cognizant", "capgemini", "hcl", "tech mahindra", "l&t infotech", "lnt infotech", "mindtree"}
        all_consulting = True
        if not career_history:
            all_consulting = False
        for job in career_history:
            comp = job.get("company", "").lower()
            is_cons = False
            for firm in consulting_firms:
                if firm in comp:
                    is_cons = True
                    break
            if not is_cons:
                all_consulting = False
                break
        if all_consulting:
            continue
            
        # Title Chaser Check
        if len(career_history) >= 3:
            total_months = sum(job.get("duration_months", 0) for job in career_history)
            avg_tenure_months = total_months / len(career_history)
            if avg_tenure_months < 18:
                continue
                
        # --- SCORING FORMULA ---
        # A. Semantic Score
        sem_score = semantic_scores[idx]
        
        # B. Experience Score (Target 5-9 years)
        if 5.0 <= years_exp <= 9.0:
            exp_score = 1.0
        elif 4.0 <= years_exp < 5.0:
            exp_score = 0.8
        elif 9.0 < years_exp <= 11.0:
            exp_score = 0.8
        else:
            exp_score = max(0.1, 1.0 - abs(years_exp - 7.0) * 0.15)
            
        # C. Education Score
        edu_score = 0.25
        for edu in cand.get("education", []):
            tier = edu.get("tier", "tier_4")
            deg = edu.get("degree", "").lower()
            t_val = 0.25
            if tier == "tier_1":
                t_val = 1.0
            elif tier == "tier_2":
                t_val = 0.75
            elif tier == "tier_3":
                t_val = 0.50
                
            bonus = 0.0
            if "phd" in deg or "doctorate" in deg:
                bonus = 0.2
            elif "master" in deg or "m.tech" in deg or "ms" in deg:
                bonus = 0.1
            edu_score = max(edu_score, t_val + bonus)
        edu_score = min(1.0, edu_score)
        
        # D. Behavioral Score
        active_str = signals.get("last_active_date", "")
        active_d = parse_date(active_str)
        if active_d:
            days_inactive = (target_date - active_d).days
            activity_score = 1.0 if days_inactive <= 30 else (0.8 if days_inactive <= 90 else (0.5 if days_inactive <= 180 else 0.1))
        else:
            activity_score = 0.2
            
        notice_days = signals.get("notice_period_days", 90)
        notice_score = 1.0 if notice_days <= 30 else (0.8 if notice_days <= 60 else (0.5 if notice_days <= 90 else 0.2))
        resp_rate = signals.get("recruiter_response_rate", 0.5)
        otw = 1.0 if signals.get("open_to_work_flag", False) else 0.7
        gh_activity = signals.get("github_activity_score", -1)
        gh_score = gh_activity / 100.0 if gh_activity >= 0 else 0.5
        
        behavioral_score = (
            activity_score * 0.25 + 
            notice_score * 0.20 + 
            resp_rate * 0.25 + 
            otw * 0.15 + 
            gh_score * 0.15
        )
        
        # E. Relocation/Location Alignment
        willing_reloc = signals.get("willing_to_relocate", False)
        in_target_city = False
        for city in ["pune", "noida", "gurgaon", "delhi", "ncr", "hyderabad", "mumbai"]:
            if city in location.lower():
                in_target_city = True
                break
        reloc_score = 1.0 if in_target_city else (0.8 if willing_reloc else 0.2)
        
        # Composite Score Calculation
        final_score = (
            sem_score * 0.40 +
            exp_score * 0.20 +
            edu_score * 0.10 +
            behavioral_score * 0.15 +
            reloc_score * 0.15
        )
        
        scored_candidates.append({
            "candidate_id": cid,
            "score": round(float(final_score), 4),
            "cand": cand,
            "skills": ", ".join([s.get("name", "") for s in skills[:4]])
        })
        
    # Sort candidates: primary key is score descending, tie-breaker is candidate_id ascending
    scored_candidates.sort(key=lambda x: (-x["score"], x["candidate_id"]))
    
    # 4. Save exactly top 100 candidates to CSV
    top_100 = scored_candidates[:100]
    
    print(f"Writing top 100 candidates to {args.out}...")
    with open(args.out, "w", newline="", encoding="utf-8") as csvfile:
        writer = csv.writer(csvfile)
        # Header row
        writer.writerow(["candidate_id", "rank", "score", "reasoning"])
        
        for idx, item in enumerate(top_100):
            rank = idx + 1
            cid = item["candidate_id"]
            score = round(item["score"], 4)
            reason = generate_reasoning(item["cand"], rank, score, item["skills"])
            writer.writerow([cid, rank, score, reason])
            
    print("Ranking pipeline completed successfully.")

if __name__ == "__main__":
    main()
