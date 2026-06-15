import json
from datetime import datetime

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
    
    with open(DATASET_PATH, "r", encoding="utf-8") as f:
        for line_idx, line in enumerate(f):
            if not line.strip():
                continue
            
            total_candidates += 1
            cand = json.loads(line)
            profile = cand.get("profile", {})
            career_history = cand.get("career_history", [])
            skills = cand.get("skills", [])
            
            cid = cand.get("candidate_id")
            name = profile.get("anonymized_name", "")
            
            is_honeypot = False
            reasons = []
            
            # Check 1: Expert proficiency with 0 duration_months
            for s in skills:
                if s.get("proficiency") == "expert" and s.get("duration_months", 0) == 0:
                    is_honeypot = True
                    reasons.append(f"Expert skill '{s.get('name')}' has 0 duration months")
                    break # One skill is enough to flag
                    
            # Check 2: Timeline anomaly (duration_months > calendar_months + 3)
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
                        calendar_months = (2026 - start_d.year) * 12 + (6 - start_d.month)
                        
                    # If duration_months is physically impossible
                    if duration_months > calendar_months + 3:
                        is_honeypot = True
                        reasons.append(f"Job duration anomaly at '{job.get('company')}': duration_months is {duration_months} but calendar range is ~{calendar_months} months")
                        break
            
            if is_honeypot:
                honeypots.append({
                    "candidate_id": cid,
                    "name": name,
                    "reasons": reasons
                })
                
    print(f"\n--- v2 Analysis Complete ---")
    print(f"Total candidates scanned: {total_candidates}")
    print(f"Honeypots detected: {len(honeypots)}")
    
    with open("C:\\Users\\kiran\\.gemini\\antigravity-ide\\scratch\\analysis_report_v2.json", "w") as f:
        json.dump(honeypots, f, indent=2)
    print("Wrote v2 honeypots to C:\\Users\\kiran\\.gemini\\antigravity-ide\\scratch\\analysis_report_v2.json")

if __name__ == "__main__":
    analyze()
