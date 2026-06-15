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
    company_dates = {}
    
    # First pass: collect start dates for each company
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
                    if comp not in company_dates:
                        company_dates[comp] = []
                    company_dates[comp].append((start_d, cand.get("candidate_id")))
                    
            if idx % 20000 == 0:
                print(f"Pass 1: processed {idx} lines...")
                
    print(f"\nUnique companies found: {len(company_dates)}")
    
    # Analyze companies
    recent_companies = {}
    for comp, dates in company_dates.items():
        # Sort dates ascending
        sorted_dates = sorted(dates, key=lambda x: x[0])
        # Find 5th percentile date to avoid being thrown off by a single outlier
        # E.g., if a company has 1000 employees and 999 started after 2023, but 1 started in 2015,
        # then the 2015 one is the outlier (honeypot candidate!) and the company's real founding was 2023.
        n = len(sorted_dates)
        p5_idx = max(0, int(n * 0.02)) # 2nd percentile
        p5_date = sorted_dates[p5_idx][0]
        
        # If the consensus start date is very recent (e.g. after 2023-01-01)
        if p5_date >= datetime(2023, 1, 1):
            recent_companies[comp] = {
                "consensus_start": p5_date.strftime("%Y-%m-%d"),
                "total_records": n,
                "outliers": []
            }
            # Find outliers: candidates who claim to have worked there before p5_date - 1 year
            for d, cid in sorted_dates:
                if d < p5_date and (p5_date - d).days > 365:
                    recent_companies[comp]["outliers"].append((cid, d.strftime("%Y-%m-%d")))
                    
    print(f"Companies apparently founded in last 3 years: {len(recent_companies)}")
    
    # Save output
    recent_companies_serializable = {}
    all_outliers = set()
    for c, info in recent_companies.items():
        if info["outliers"]:
            recent_companies_serializable[c] = info
            for cid, _ in info["outliers"]:
                all_outliers.add(cid)
                
    print(f"Total outlier candidates in recent companies: {len(all_outliers)}")
    
    report = {
        "recent_companies": recent_companies_serializable,
        "outlier_count": len(all_outliers),
        "outliers_list": sorted(list(all_outliers))
    }
    
    with open("C:\\Users\\kiran\\.gemini\\antigravity-ide\\scratch\\companies_report.json", "w") as f:
        json.dump(report, f, indent=2)
    print("Wrote companies report to C:\\Users\\kiran\\.gemini\\antigravity-ide\\scratch\\companies_report.json")

if __name__ == "__main__":
    analyze()
