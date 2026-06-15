import json
from datetime import datetime
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer

DATASET_PATH = "d:\\cdrive\\redrob\\[PUB] India_runs_data_and_ai_challenge\\[PUB] India_runs_data_and_ai_challenge\\India_runs_data_and_ai_challenge\\candidates.jsonl"

def parse_date(date_str):
    if not date_str:
        return None
    try:
        return datetime.strptime(date_str, "%Y-%m-%d")
    except Exception:
        return None

def main():
    candidates = []
    texts = []
    
    # 1. Load data
    print("Loading candidate records...")
    with open(DATASET_PATH, "r", encoding="utf-8") as f:
        for idx, line in enumerate(f):
            if not line.strip():
                continue
            cand = json.loads(line)
            candidates.append(cand)
            
            # Combine textual fields for TF-IDF indexing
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
            
            if idx % 30000 == 0:
                print(f"Loaded {idx} records...")
                
    n_total = len(candidates)
    print(f"Loaded {n_total} candidates. Vectorizing...")
    
    # 2. Fit TF-IDF on candidate profiles
    vectorizer = TfidfVectorizer(stop_words='english', ngram_range=(1, 2), min_df=2)
    X = vectorizer.fit_transform(texts)
    
    # Define Job Description Query Text
    # Focus heavily on production experience with sentence-transformers, vector search, evaluations, strong python
    jd_query = """
    Founding Senior AI Engineer NLP machine learning systems embeddings sentence-transformers vector databases Pinecone FAISS Qdrant Weaviate hybrid search ranking systems evaluation frameworks NDCG MRR MAP python product company
    """
    q_vec = vectorizer.transform([jd_query])
    
    # Calculate cosine similarity
    print("Calculating cosine similarity...")
    semantic_scores = (X * q_vec.T).toarray().flatten()
    
    # 3. Apply scoring rules & filters
    scored_candidates = []
    
    # Excluded categories counters
    honeypot_count = 0
    non_tech_count = 0
    consulting_only_count = 0
    title_chaser_count = 0
    experience_penalty_count = 0
    
    target_date = datetime(2026, 6, 11)
    
    print("Evaluating candidate profiles...")
    for idx, cand in enumerate(candidates):
        cid = cand.get("candidate_id")
        profile = cand.get("profile", {})
        career_history = cand.get("career_history", [])
        skills = cand.get("skills", [])
        education = cand.get("education", [])
        signals = cand.get("redrob_signals", {})
        
        name = profile.get("anonymized_name", "")
        years_exp = profile.get("years_of_experience", 0)
        current_title = profile.get("current_title", "")
        country = profile.get("country", "")
        location = profile.get("location", "")
        
        # --- HONEYPOT FILTERS (Rule 1, 2, 3) ---
        is_hp = False
        
        # Skill anomaly check
        for s in skills:
            if s.get("proficiency") == "expert" and s.get("duration_months", 0) == 0:
                is_hp = True
                break
                
        # Date duration mismatch check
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
                    is_hp = True
                    break
                    
        # Startup date anomaly check
        for job in career_history:
            comp = job.get("company", "").strip()
            start_str = job.get("start_date")
            start_d = parse_date(start_str)
            if start_d:
                if "Sarvam AI" in comp and start_d < datetime(2023, 7, 1):
                    is_hp = True
                elif "Krutrim" in comp and start_d < datetime(2023, 12, 1):
                    is_hp = True
                    
        if is_hp:
            honeypot_count += 1
            continue  # Discard honeypot candidate
            
        # --- NON-TECHNICAL ROLE FILTER (Keyword Stuffer Trap) ---
        # If the candidate's current role is non-technical, discard them.
        non_tech_titles = {
            "hr manager", "accountant", "mechanical engineer", "project manager", 
            "customer support", "operations manager", "content writer", 
            "sales executive", "civil engineer", "marketing manager", "office administrator"
        }
        if current_title.lower() in non_tech_titles:
            non_tech_count += 1
            continue
            
        # --- CONSULTING ONLY FILTER ---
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
            consulting_only_count += 1
            continue
            
        # --- TITLE CHASER FILTER ---
        # Check average tenure
        if len(career_history) >= 3:
            total_months = sum(job.get("duration_months", 0) for job in career_history)
            avg_tenure_months = total_months / len(career_history)
            if avg_tenure_months < 18:
                title_chaser_count += 1
                continue
                
        # --- COMPUTE SCORE PARTS ---
        
        # 1. Semantic Similarity (normalized)
        sem_score = semantic_scores[idx]
        
        # 2. Experience Match (Target 5-9 years, ideal 6-8)
        if 5.0 <= years_exp <= 9.0:
            exp_score = 1.0
        elif 4.0 <= years_exp < 5.0:
            exp_score = 0.8
        elif 9.0 < years_exp <= 11.0:
            exp_score = 0.8
        else:
            exp_score = max(0.1, 1.0 - abs(years_exp - 7.0) * 0.15)
            
        # 3. Education Tier List
        edu_score = 0.25 # Default low
        for edu in education:
            tier = edu.get("tier", "tier_4")
            deg = edu.get("degree", "").lower()
            
            # Base score by tier
            t_val = 0.25
            if tier == "tier_1":
                t_val = 1.0
            elif tier == "tier_2":
                t_val = 0.75
            elif tier == "tier_3":
                t_val = 0.50
                
            # Master's / PhD bonus
            bonus = 0.0
            if "phd" in deg or "doctorate" in deg:
                bonus = 0.2
            elif "master" in deg or "m.tech" in deg or "ms" in deg:
                bonus = 0.1
                
            edu_score = max(edu_score, t_val + bonus)
        edu_score = min(1.0, edu_score)
        
        # 4. Behavioral signals from Redrob platform
        # Availability (last active, open to work, notice period)
        active_str = signals.get("last_active_date", "")
        active_d = parse_date(active_str)
        if active_d:
            days_inactive = (target_date - active_d).days
            if days_inactive <= 30:
                activity_score = 1.0
            elif days_inactive <= 90:
                activity_score = 0.8
            elif days_inactive <= 180:
                activity_score = 0.5
            else:
                activity_score = 0.1
        else:
            activity_score = 0.2
            
        # Notice Period (lower is better, buying up to 30 days, 30+ has higher bar)
        notice_days = signals.get("notice_period_days", 90)
        if notice_days <= 30:
            notice_score = 1.0
        elif notice_days <= 60:
            notice_score = 0.8
        elif notice_days <= 90:
            notice_score = 0.5
        else:
            notice_score = 0.2
            
        # Recruiter response rate (fraction)
        resp_rate = signals.get("recruiter_response_rate", 0.5)
        
        # Open to work flag
        otw = 1.0 if signals.get("open_to_work_flag", False) else 0.7
        
        # GitHub activity (important proxy for active developer/ML engineer)
        gh_activity = signals.get("github_activity_score", -1)
        gh_score = 0.5 # default
        if gh_activity >= 0:
            gh_score = gh_activity / 100.0
            
        # Combine behavioral signals
        behavioral_score = (
            activity_score * 0.25 + 
            notice_score * 0.20 + 
            resp_rate * 0.25 + 
            otw * 0.15 + 
            gh_score * 0.15
        )
        
        # 5. Relocation Check
        # Work mode preference: Pune/Noida-preferred or willing to relocate
        willing_reloc = signals.get("willing_to_relocate", False)
        pref_mode = signals.get("preferred_work_mode", "onsite")
        
        in_target_city = False
        target_cities = ["pune", "noida", "gurgaon", "delhi", "ncr", "hyderabad", "mumbai"]
        loc_lower = location.lower()
        for city in target_cities:
            if city in loc_lower:
                in_target_city = True
                break
                
        reloc_score = 1.0
        if not in_target_city:
            if willing_reloc:
                reloc_score = 0.8 # small penalty for relocation overhead
            else:
                reloc_score = 0.2 # heavy penalty if not in city and unwilling to relocate
                
        # --- FINAL SCORE COMBINATION ---
        # Let's use weights close to the prompt and optimize for final composite
        # semantic: 40%, experience: 20%, education: 10%, behavioral: 15%, relocation: 15%
        final_score = (
            sem_score * 0.40 +
            exp_score * 0.20 +
            edu_score * 0.10 +
            behavioral_score * 0.15 +
            reloc_score * 0.15
        )
        
        scored_candidates.append({
            "candidate_id": cid,
            "name": name,
            "years_exp": years_exp,
            "current_title": current_title,
            "company": career_history[0].get("company", "") if career_history else "None",
            "score": float(final_score),
            "sem_score": float(sem_score),
            "exp_score": float(exp_score),
            "edu_score": float(edu_score),
            "behavior_score": float(behavioral_score),
            "reloc_score": float(reloc_score),
            "location": location,
            "skills": ", ".join([s.get("name", "") for s in skills[:6]]),
            "headline": profile.get("headline", "")
        })
        
    print(f"\nEvaluation Results:")
    print(f"Honeypots Discarded: {honeypot_count}")
    print(f"Non-Tech Discarded: {non_tech_count}")
    print(f"Consulting Only Discarded: {consulting_only_count}")
    print(f"Title Chasers Discarded: {title_chaser_count}")
    print(f"Remaining Valid Candidates: {len(scored_candidates)}")
    
    # Sort candidates
    scored_candidates.sort(key=lambda x: (-x["score"], x["candidate_id"]))
    
    print("\n--- TOP 10 RANKED CANDIDATES ---")
    for idx, c in enumerate(scored_candidates[:10]):
        print(f"Rank {idx+1}: {c['candidate_id']} | {c['name']:<20} | Exp: {c['years_exp']} yrs | Title: {c['current_title']} at {c['company']} | Score: {c['score']:.4f} (Sem: {c['sem_score']:.3f}, Exp: {c['exp_score']:.2f}, Behavior: {c['behavior_score']:.2f}, Reloc: {c['reloc_score']:.2f})")
        print(f"  Headline: {c['headline']}")
        print(f"  Skills  : {c['skills']}")
        print(f"  Location: {c['location']}")
        print("-" * 80)

if __name__ == "__main__":
    main()
