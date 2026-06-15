# TalentMind AI — Recruiter Screening & Alignment Matrix

TalentMind AI is a production-grade, AI-native recruitment intelligence platform designed to replace simple keyword matching with semantic profile understanding, hybrid ranking algorithms, and explainable behavioral signals. Built for the Redrob Intelligent Candidate Discovery & Ranking Challenge.

---

## 1. Core Architecture Overview

TalentMind AI operates on a dual-component architecture consisting of a high-performance offline ranking pipeline and an interactive recruiter analytics interface:

```
  ┌────────────────────────────────────────────────────────┐
  │                   NEXT.JS 15 FRONTEND                  │
  │  (Interactive Matcher Sliders, Analytics & AI Chat)    │
  └───────────────────────────┬────────────────────────────┘
                              │ API Calls (JSON)
                              ▼
  ┌────────────────────────────────────────────────────────┐
  │                   FASTAPI API SERVER                   │
  │     (Dynamic Scoring, Resume Parsing & LLM Q&A)        │
  └───────────────────────────┬────────────────────────────┘
                              │
                              ▼
  ┌────────────────────────────────────────────────────────┐
  │                    HYBRID RANKING CORE                 │
  │    (TF-IDF Semantics, Timeline Audits, Bias Shield)    │
  └────────────────────────────────────────────────────────┘
```

### Dynamic Scoring Math
Candidates are ranked against the Job Description query vector according to the following mathematical weighting schema:

$$\text{FINAL\_SCORE} = 0.40 \times S_{\text{semantic}} + 0.20 \times S_{\text{experience}} + 0.10 \times S_{\text{education}} + 0.15 \times S_{\text{behavioral}} + 0.15 \times S_{\text{relocation}}$$

1. **Semantic Text Fit** ($S_{\text{semantic}}$): Considers cosine similarity between candidate-consolidated text and the target Job Description query using a fitted 2-gram TF-IDF vectorizer.
2. **Experience Alignment** ($S_{\text{experience}}$): Penalizes candidates falling below the 5-year seniority threshold.
3. **Academic Prestige** ($S_{\text{education}}$): Ranks profiles by institutional tier (IIT/NIT/Stanford) and highest completed degree (PhD/Master's bonus).
4. **Behavioral Index** ($S_{\text{behavioral}}$): Scores communication rates, activity log recency, notice period duration (preferring sub-30-day notice), and GitHub contribution metrics.
5. **Relocation Alignment** ($S_{\text{relocation}}$): Weights preferred work mode and willingness to relocate relative to target Noida/Pune locations.

---

## 2. Platform Protection: Honeypots & Traps Shield

We implement strict, rules-based candidate filtering to exclude impossible profile traps (honeypots) and mismatch categories before ranking:

1. **Zero-Duration Experts**: Any candidate claiming `proficiency == "expert"` but `duration_months == 0` for any skill is flagged and excluded.
2. **Date Duration Anomaly**: Compares stated `duration_months` at each job with the actual calendar difference between `start_date` and `end_date`. Discrepancies > 3 months are excluded.
3. **Startup Founding Dates**: Checks for candidates claiming employment at **Sarvam AI** before July 2023 or **Krutrim** before December 2023. These represent impossible dates and are excluded.
4. **Non-Technical Keyword Stuffers**: Automatically filters out profiles with non-technical active roles (e.g. Marketing Manager, HR, Accountant) trying to apply for AI roles.
5. **Consulting-Only Trap**: Screens out candidates whose employment histories exist *only* at large consulting services (e.g. Wipro, Infosys, TCS, Cognizant) without any product-company experience.

---

## 3. How to Install, Run & Test

Ensure you have **Python 3.11** and **Node.js (v18+)** installed.

### A. Run the Offline Ranking Pipeline
Use this to generate the competition-compliant `ranked_output.csv` from the 100k candidate pool:

```bash
# 1. Install dependencies
pip install -r backend/requirements.txt

# 2. Run the offline ranker
python rank.py --candidates "./[PUB] India_runs_data_and_ai_challenge/[PUB] India_runs_data_and_ai_challenge/India_runs_data_and_ai_challenge/candidates.jsonl" --out "./ranked_output.csv"
```

### B. Validate the CSV Format
Run the official validator script on our output:

```bash
python "./[PUB] India_runs_data_and_ai_challenge/[PUB] India_runs_data_and_ai_challenge/India_runs_data_and_ai_challenge/validate_submission.py" "./ranked_output.csv"
```

### C. Launch the Interactive Portal

#### Step 1: Start the Backend API
The FastAPI server serves endpoints for parsed details, live weight slider reranking, comparison boards, and AI Q&A chats.

```bash
cd backend
python -m app.main
```
The server will boot on `http://127.0.0.1:8000`.

#### Step 2: Start the Next.js Frontend
```bash
cd frontend
# Install packages
npm.cmd install
# Start developer server
npm.cmd run dev
```
Open `http://localhost:3000` to interact with the dashboard.
