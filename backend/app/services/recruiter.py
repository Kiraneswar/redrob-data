from typing import List, Dict, Tuple
from app.config import settings
from app.models import CandidateDetail, JobDescription, ChatMessage

if settings.GEMINI_API_KEY:
    import google.generativeai as genai

def generate_recruiter_insights(candidate: CandidateDetail, job: JobDescription) -> Tuple[str, List[str], List[str], str, List[str]]:
    """
    Generates structured recruiter insights for a candidate.
    Returns: (why_fits, strengths, missing_skills, hiring_recommendation, interview_questions)
    """
    if not settings.GEMINI_API_KEY:
        # High-fidelity dynamic generation based on data features
        cand_skills = set(s.lower() for s in candidate.skills)
        job_mand = set(s.lower() for s in job.mandatory_skills)
        
        missing = [skill for skill in job.mandatory_skills if skill.lower() not in cand_skills]
        matched_skills = [skill for skill in job.mandatory_skills if skill.lower() in cand_skills]
        
        # Determine why fits
        if candidate.experience_years >= job.experience_required:
            why_fits = f"{candidate.name} is a highly suitable candidate, meeting the required tenure of {job.experience_required} years with {candidate.experience_years} years of background. They demonstrate domain expertise with key skills like {', '.join(matched_skills[:3])}."
        else:
            why_fits = f"{candidate.name} demonstrates good potential but has {candidate.experience_years} years of experience, falling slightly short of the {job.experience_required} years required. However, they show project exposure in {', '.join(matched_skills[:2])}."
            
        strengths = [
            f"Over {candidate.experience_years} years of professional experience in related domains.",
            f"Strong projects such as '{candidate.projects[0].title if candidate.projects else 'Cloud Platform'}'."
        ]
        if candidate.education and candidate.education[0].tier == 1:
            strengths.append(f"Graduated from an elite Tier 1 institution: {candidate.education[0].school}.")
            
        hiring_recommendation = "Recommend for Interview" if candidate.match_score >= 80 else ("Review Profile" if candidate.match_score >= 60 else "Reject")
        if candidate.fraud_score > 0.6:
            hiring_recommendation = "Reject (Flagged: Possible Resume Irregularities)"
            why_fits = "Not recommended due to structural contradictions in the career timeline."
            
        questions = [
            f"Walk us through your contribution in '{candidate.projects[0].title if candidate.projects else 'your recent project'}'. What specific issues did you solve?",
            f"How do you manage complex workflows using {matched_skills[0] if matched_skills else 'your primary stack'}?"
        ]
        if missing:
            questions.append(f"We noticed a gap in production usage of {missing[0]}. Can you tell us about any experience you have with similar tools?")
            
        return why_fits, strengths, missing, hiring_recommendation, questions

    # API Mode: Use Gemini
    try:
        prompt = f"""
        You are a Senior Technical Recruiter. Analyze this candidate for the following Job Description:
        
        JOB DESCRIPTION:
        Title: {job.title}
        Experience Required: {job.experience_required} years
        Mandatory Skills: {', '.join(job.mandatory_skills)}
        Requirements: {job.requirements}
        
        CANDIDATE PROFILE:
        Name: {candidate.name}
        Experience: {candidate.experience_years} years
        Skills: {', '.join(candidate.skills)}
        Education: {[{'degree': e.degree, 'school': e.school, 'tier': e.tier} for e in candidate.education]}
        Projects: {[{'title': p.title, 'tech': p.technologies} for p in candidate.projects]}
        
        Output your analysis in exactly this JSON format:
        {{
            "why_candidate_fits": "Short paragraph (2-3 sentences) detailing their alignment.",
            "strengths": ["Strength 1", "Strength 2", "Strength 3"],
            "missing_skills": ["Missing skill 1", "Missing skill 2"],
            "hiring_recommendation": "Recruiter-style summary and decision (e.g. Strong Hire, Hold, Reject)",
            "interview_questions": ["Custom question 1", "Custom question 2", "Custom question 3"]
        }}
        """
        
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        
        import json
        data = json.loads(response.text)
        return (
            data.get("why_candidate_fits", ""),
            data.get("strengths", []),
            data.get("missing_skills", []),
            data.get("hiring_recommendation", ""),
            data.get("interview_questions", [])
        )
    except Exception as e:
        print(f"Error calling Gemini recruiter generator: {e}. Falling back to heuristics.")
        # Fallback to offline generator
        settings.GEMINI_API_KEY = "" # Temporarily mock
        res = generate_recruiter_insights(candidate, job)
        return res

def handle_chat_analysis(query: str, history: List[ChatMessage], candidates: List[CandidateDetail]) -> str:
    """
    Answers user recruiting questions about candidate comparisons.
    """
    if not settings.GEMINI_API_KEY:
        # Heuristic smart reply builder
        query_lower = query.lower()
        if "compare" in query_lower or "better" in query_lower or "vs" in query_lower:
            if len(candidates) >= 2:
                c1, c2 = candidates[0], candidates[1]
                if c1.match_score < c2.match_score:
                    c1, c2 = c2, c1
                res = f"### Comparative Analysis: {c1.name} vs {c2.name}\n\n"
                res += f"**{c1.name}** ranks higher with a **{c1.match_score}% Match Score** (vs **{c2.name}** at **{c2.match_score}%**).\n\n"
                res += f"**Key Differentiators:**\n"
                res += f"- **Experience**: {c1.name} has {c1.experience_years} years of experience, while {c2.name} has {c2.experience_years} years.\n"
                
                c1_skills = set(c1.skills)
                c2_skills = set(c2.skills)
                diff_skills = c1_skills.difference(c2_skills)
                if diff_skills:
                    res += f"- **Skills Advantage**: {c1.name} brings skills in **{', '.join(list(diff_skills)[:3])}** which are absent or weaker in {c2.name}'s profile.\n"
                
                # Check for fraud warnings
                if c2.fraud_score > 0.5:
                    res += f"- **Risk Signals**: {c2.name} was flagged with a high fraud/inconsistency rating ({int(c2.fraud_score*100)}%), representing a major timeline risk.\n"
                
                res += f"\n**Recommendation:**\n"
                res += f"Proceed with {c1.name} first. They present a lower-risk profile, better technical alignment, and solid career history."
                return res
            elif len(candidates) == 1:
                c = candidates[0]
                return f"### Candidate Summary: {c.name}\n\n{c.name} has a match score of **{c.match_score}%** and {c.experience_years} years of experience. Strengths include: {', '.join(c.strengths[:2])}. If you upload a second candidate, I can perform a side-by-side comparison."
            
        return f"To assist you, please select candidate records on the list. I can compare their skills alignment, highlight career timelines, and check risk indexes. (Currently viewing {', '.join(c.name for c in candidates) if candidates else 'no candidates'})."

    # API Mode: Use Gemini
    try:
        cand_context = ""
        for c in candidates:
            cand_context += f"""
            Candidate Name: {c.name}
            Match Score: {c.match_score}%
            Experience: {c.experience_years} years
            Skills: {', '.join(c.skills)}
            Strengths: {', '.join(c.strengths)}
            Risk Indicators: {', '.join(c.risk_indicators)}
            Why Fits: {c.why_candidate_fits}
            ---
            """
            
        chat_history_str = ""
        for h in history:
            chat_history_str += f"{h.sender.upper()}: {h.text}\n"
            
        prompt = f"""
        You are a Recruiting AI Assitant. Answer the Recruiter's question about the candidate(s) listed below.
        
        CANDIDATES UNDER CONSIDERATION:
        {cand_context}
        
        CHAT HISTORY:
        {chat_history_str}
        
        RECRUITER QUESTION:
        {query}
        
        Provide a concise, professional, structured explanation (use markdown). Highlight score comparisons, skill sets, and potential risks.
        """
        
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        print(f"Error in Gemini chat: {e}. Falling back to heuristic answers.")
        settings.GEMINI_API_KEY = "" # Temporarily mock
        return handle_chat_analysis(query, history, candidates)
