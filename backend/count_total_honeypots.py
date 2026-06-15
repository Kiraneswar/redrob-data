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

def main():
    honeypot_ids = set()
    reasons_map = {}
    
    with open(DATASET_PATH, "r", encoding="utf-8") as f:
        for idx, line in enumerate(f):
            if not line.strip():
                continue
            cand = json.loads(line)
            cid = cand.get("candidate_id")
            profile = cand.get("profile", {})
            career_history = cand.get("career_history", [])
            skills = cand.get("skills", [])
            
            reasons = []
            
            # 1. Zero duration expert skills
            for s in skills:
                if s.get("proficiency") == "expert" and s.get("duration_months", 0) == 0:
                    reasons.append(f"Expert skill '{s.get('name')}' has 0 duration months")
                    
            # 2. Career calendar duration mismatch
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
                        reasons.append(f"Job duration anomaly at '{job.get('company')}': duration_months is {dur} but calendar is {calendar}")
                        
            # 3. Startup anomalies (Sarvam AI / Krutrim)
            for job in career_history:
                comp = job.get("company", "").strip()
                start_str = job.get("start_date")
                start_d = parse_date(start_str)
                if start_d:
                    if "Sarvam AI" in comp and start_d < datetime(2023, 7, 1):
                        reasons.append(f"Started at Sarvam AI early ({start_str})")
                    elif "Krutrim" in comp and start_d < datetime(2023, 12, 1):
                        reasons.append(f"Started at Krutrim early ({start_str})")
                        
            if reasons:
                honeypot_ids.add(cid)
                reasons_map[cid] = reasons
                
    print(f"\nTotal unique honeypots detected: {len(honeypot_ids)}")
    # Save honeypots list
    with open("C:\\Users\\kiran\\.gemini\\antigravity-ide\\scratch\\total_honeypots.json", "w") as f:
        json.dump({
            "count": len(honeypot_ids),
            "honeypots": sorted(list(honeypot_ids)),
            "details": reasons_map
        }, f, indent=2)
    print("Wrote total honeypots to C:\\Users\\kiran\\.gemini\\antigravity-ide\\scratch\\total_honeypots.json")

if __name__ == "__main__":
    main()
