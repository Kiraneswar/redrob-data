import json
from datetime import datetime
import re

DATASET_PATH = "d:\\cdrive\\redrob\\[PUB] India_runs_data_and_ai_challenge\\[PUB] India_runs_data_and_ai_challenge\\India_runs_data_and_ai_challenge\\candidates.jsonl"

def parse_date(date_str):
    if not date_str:
        return None
    try:
        return datetime.strptime(date_str, "%Y-%m-%d")
    except Exception:
        return None

def analyze():
    total_candidates = 0
    honeypots = []
    consulting_only_candidates = []
    title_chasers = []
    
    # Statistical counters
    experience_dist = []
    roles_count = {}
    country_count = {}
    skills_count = {}
    
    with open(DATASET_PATH, "r", encoding="utf-8") as f:
        for line_idx, line in enumerate(f):
            if not line.strip():
                continue
            
            total_candidates += 1
            cand = json.loads(line)
            profile = cand.get("profile", {})
            career_history = cand.get("career_history", [])
            skills = cand.get("skills", [])
            education = cand.get("education", [])
            
            cid = cand.get("candidate_id")
            name = profile.get("anonymized_name", "")
            years_exp = profile.get("years_of_experience", 0)
            current_title = profile.get("current_title", "")
            country = profile.get("country", "")
            
            # Record statistics
            experience_dist.append(years_exp)
            country_count[country] = country_count.get(country, 0) + 1
            roles_count[current_title] = roles_count.get(current_title, 0) + 1
            
            for s in skills:
                sname = s.get("name", "")
                skills_count[sname] = skills_count.get(sname, 0) + 1
            
            # --- HONEYPOT DETECTORS ---
            is_honeypot = False
            reasons = []
            
            # 1. 'expert' proficiency with 0 duration_months
            expert_zero_dur = 0
            for s in skills:
                if s.get("proficiency") == "expert" and s.get("duration_months", 0) == 0:
                    expert_zero_dur += 1
            if expert_zero_dur >= 5: # Threshold of 5 or more expert skills with 0 duration
                is_honeypot = True
                reasons.append(f"{expert_zero_dur} expert skills with 0 duration months")
                
            # 2. Company duration vs date range mismatch
            for job in career_history:
                start_date_str = job.get("start_date")
                end_date_str = job.get("end_date")
                duration_months = job.get("duration_months", 0)
                
                start_d = parse_date(start_date_str)
                end_d = parse_date(end_date_str)
                
                if start_d:
                    if end_d:
                        calendar_months = (end_d.year - start_d.year) * 12 + (end_d.month - start_d.month)
                    else:
                        # Assume active current job relative to June 2026
                        calendar_months = (2026 - start_d.year) * 12 + (6 - start_d.month)
                        
                    # If duration_months is impossible (e.g. duration_months is 96 (8 years) but calendar is only 12 months)
                    if duration_months > calendar_months + 12 and calendar_months < 48: # large discrepancies
                        is_honeypot = True
                        reasons.append(f"Job duration anomaly at '{job.get('company')}': duration_months is {duration_months} but calendar range is ~{calendar_months} months")
            
            if is_honeypot:
                honeypots.append({
                    "candidate_id": cid,
                    "name": name,
                    "reasons": reasons
                })
                
            # --- CONSULTING ONLY TRAP ---
            consulting_firms = {"tcs", "tata consultancy services", "infosys", "wipro", "accenture", "cognizant", "capgemini", "hcl", "tech mahindra", "l&t infotech", "lnt infotech", "mindtree"}
            all_consulting = True
            if not career_history:
                all_consulting = False
            for job in career_history:
                comp = job.get("company", "").lower()
                # Check if this company is in our consulting list
                is_cons = False
                for firm in consulting_firms:
                    if firm in comp:
                        is_cons = True
                        break
                if not is_cons:
                    all_consulting = False
                    break
            if all_consulting:
                consulting_only_candidates.append(cid)
                
            # --- TITLE CHASER TRAP ---
            # Optimizing for Senior -> Staff -> Principal every 1.5 years
            # Let's count job switches and check titles
            if len(career_history) >= 3:
                short_tenure_switches = 0
                for job in career_history:
                    dur = job.get("duration_months", 0)
                    if dur > 0 and dur < 18: # Less than 1.5 years
                        short_tenure_switches += 1
                if short_tenure_switches == len(career_history):
                    title_chasers.append(cid)
                    
            if line_idx % 20000 == 0:
                print(f"Processed {line_idx} lines...")
                
    print(f"\n--- Analysis Complete ---")
    print(f"Total candidates scanned: {total_candidates}")
    print(f"Honeypots detected: {len(honeypots)}")
    print(f"Consulting-only candidates detected: {len(consulting_only_candidates)}")
    print(f"Title chasers detected: {len(title_chasers)}")
    
    # Save a report
    report = {
        "total_candidates": total_candidates,
        "honeypots_count": len(honeypots),
        "honeypots_sample": honeypots[:10],
        "consulting_only_count": len(consulting_only_candidates),
        "title_chasers_count": len(title_chasers),
        "countries": sorted(country_count.items(), key=lambda x: x[1], reverse=True)[:10],
        "roles": sorted(roles_count.items(), key=lambda x: x[1], reverse=True)[:10],
        "skills": sorted(skills_count.items(), key=lambda x: x[1], reverse=True)[:10]
    }
    
    with open("C:\\Users\\kiran\\.gemini\\antigravity-ide\\scratch\\analysis_report.json", "w") as f:
        json.dump(report, f, indent=2)
    print("Wrote analysis report to C:\\Users\\kiran\\.gemini\\antigravity-ide\\scratch\\analysis_report.json")

if __name__ == "__main__":
    analyze()
