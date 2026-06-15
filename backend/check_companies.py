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
    company_earliest = {}
    
    with open(DATASET_PATH, "r", encoding="utf-8") as f:
        for idx, line in enumerate(f):
            if not line.strip():
                continue
            cand = json.loads(line)
            career_history = cand.get("career_history", [])
            for job in career_history:
                comp = job.get("company", "").strip()
                start_str = job.get("start_date")
                start_d = parse_date(start_str)
                if comp and start_d:
                    if comp not in company_earliest or start_d < company_earliest[comp][0]:
                        company_earliest[comp] = (start_d, cand.get("candidate_id"))
                        
    # Sort companies by earliest start date descending to find the newest companies
    sorted_companies = sorted(company_earliest.items(), key=lambda x: x[1][0], reverse=True)
    
    print("\n--- Company Earliest Start Dates ---")
    for comp, (d, cid) in sorted_companies:
        print(f"Company: {comp:<30} Earliest Start: {d.strftime('%Y-%m-%d')} (Candidate: {cid})")

if __name__ == "__main__":
    analyze()
