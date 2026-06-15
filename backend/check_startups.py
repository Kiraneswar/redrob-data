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
    anomalous_candidates = []
    
    # Real-world founding dates for recently founded companies in the dataset:
    # Sarvam AI: Founded in July 2023
    # Krutrim: Founded in late 2023 (e.g. December 2023)
    
    with open(DATASET_PATH, "r", encoding="utf-8") as f:
        for idx, line in enumerate(f):
            if not line.strip():
                continue
            cand = json.loads(line)
            cid = cand.get("candidate_id")
            name = cand.get("profile", {}).get("anonymized_name", "")
            career_history = cand.get("career_history", [])
            
            is_anomalous = False
            reasons = []
            
            for job in career_history:
                comp = job.get("company", "").strip()
                start_str = job.get("start_date")
                start_d = parse_date(start_str)
                
                if start_d:
                    # Sarvam AI check (founded July 2023)
                    if "Sarvam AI" in comp and start_d < datetime(2023, 7, 1):
                        is_anomalous = True
                        reasons.append(f"Started at Sarvam AI in {start_str} (founded July 2023)")
                        
                    # Krutrim check (founded Dec 2023)
                    elif "Krutrim" in comp and start_d < datetime(2023, 12, 1):
                        is_anomalous = True
                        reasons.append(f"Started at Krutrim in {start_str} (founded Dec 2023)")
                        
            if is_anomalous:
                anomalous_candidates.append({
                    "candidate_id": cid,
                    "name": name,
                    "reasons": reasons
                })
                
    print(f"\n--- Startup Anomaly Scan ---")
    print(f"Total anomalous candidates: {len(anomalous_candidates)}")
    for item in anomalous_candidates[:10]:
        print(f"Candidate: {item['candidate_id']} ({item['name']}) -> {item['reasons']}")
        
    with open("C:\\Users\\kiran\\.gemini\\antigravity-ide\\scratch\\startup_anomalies.json", "w") as f:
        json.dump(anomalous_candidates, f, indent=2)
    print("Wrote results to C:\\Users\\kiran\\.gemini\\antigravity-ide\\scratch\\startup_anomalies.json")

if __name__ == "__main__":
    analyze()
