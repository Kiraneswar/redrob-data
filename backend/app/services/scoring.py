import numpy as np
from typing import Dict
from app.models import CandidateDetail, JobDescription, Weights, ScoreBreakdown

def calculate_skills_overlap(cand_skills: list, job_mandatory: list, job_optional: list) -> float:
    if not job_mandatory:
        return 0.5
        
    cand_set = set(s.lower() for s in cand_skills)
    mand_set = set(s.lower() for s in job_mandatory)
    opt_set = set(s.lower() for s in job_optional)
    
    # Calculate mandatory overlap
    mand_matched = mand_set.intersection(cand_set)
    mand_score = len(mand_matched) / len(mand_set) if mand_set else 1.0
    
    # Calculate optional overlap
    opt_score = 1.0
    if opt_set:
        opt_matched = opt_set.intersection(cand_set)
        opt_score = len(opt_matched) / len(opt_set)
        
    # Semantic similarity approximation (0.8 * mandatory + 0.2 * optional)
    return float(0.8 * mand_score + 0.2 * opt_score)

def calculate_experience_score(candidate_exp: float, required_exp: float) -> float:
    if required_exp <= 0:
        return 1.0
    
    diff = candidate_exp - required_exp
    if diff >= 0:
        # Candidate meets or exceeds experience. Slight bonus up to 1.1, capped at 1.0.
        return min(1.0, 1.0 + (diff * 0.02))
    else:
        # Candidate is under-qualified. Linear penalty.
        penalty = abs(diff) / required_exp
        return max(0.0, 1.0 - penalty)

def calculate_project_score(projects: list, mandatory_skills: list) -> float:
    if not projects or not mandatory_skills:
        return 0.5
        
    mand_lower = [s.lower() for s in mandatory_skills]
    project_text = ""
    for p in projects:
        project_text += f" {p.title.lower()} {p.description.lower()} {' '.join(p.technologies).lower()}"
        
    matches = 0
    for skill in mand_lower:
        if skill in project_text:
            matches += 1
            
    return float(matches / len(mandatory_skills) if mandatory_skills else 1.0)

def calculate_education_score(education: list) -> float:
    if not education:
        return 0.5
        
    best_edu = education[0]
    tier_score = 0.6  # Default tier 3
    
    for edu in education:
        if edu.tier == 1:
            tier_score = 1.0
            break
        elif edu.tier == 2:
            tier_score = 0.8
            
    # Degree level bonus
    degree_bonus = 0.0
    for edu in education:
        deg = edu.degree.lower()
        if "phd" in deg or "doctorate" in deg:
            degree_bonus = 0.2
            break
        elif "m.tech" in deg or "ms" in deg or "master" in deg:
            degree_bonus = 0.1
            
    return min(1.0, tier_score + degree_bonus)

def compute_hybrid_score(
    candidate: CandidateDetail, 
    job: JobDescription, 
    weights: Weights,
    semantic_similarity_value: float = None
) -> ScoreBreakdown:
    # 1. Semantic Skill Overlap / Embedding Cosine Similarity
    if semantic_similarity_value is None:
        # Offline mode fallback: calculate skill overlap index
        semantic_score = calculate_skills_overlap(candidate.skills, job.mandatory_skills, job.optional_skills)
    else:
        semantic_score = semantic_similarity_value
        
    # 2. Experience Match
    exp_score = calculate_experience_score(candidate.experience_years, job.experience_required)
    
    # 3. Project Relevance
    proj_score = calculate_project_score(candidate.projects, job.mandatory_skills)
    
    # 4. Education Fit
    edu_score = calculate_education_score(candidate.education)
    
    # 5. Behavioral Signals
    behavior_score = (
        candidate.behavioral_signals.leadership +
        candidate.behavioral_signals.collaboration +
        candidate.behavioral_signals.problem_solving
    ) / 3.0
    
    # 6. Recruiter Preference (e.g. check domain match or fraud penalization)
    rec_pref = 0.95
    if candidate.role.lower() in job.title.lower():
        rec_pref += 0.05
    if candidate.fraud_score > 0.5:
        # Heavy penalty for fraud suspects
        rec_pref -= 0.6
    rec_pref = max(0.1, min(1.0, rec_pref))
    
    # Weighted calculation
    final_score = (
        weights.semantic_similarity * semantic_score +
        weights.experience_match * exp_score +
        weights.project_relevance * proj_score +
        weights.education_fit * edu_score +
        weights.behavioral_score * behavior_score +
        weights.recruiter_preference * rec_pref
    )
    
    # Scale to 100-point system
    final_score_scaled = float(round(final_score * 100.0, 1))
    
    return ScoreBreakdown(
        semantic_similarity=round(semantic_score, 2),
        experience_match=round(exp_score, 2),
        project_relevance=round(proj_score, 2),
        education_fit=round(edu_score, 2),
        behavioral_score=round(behavior_score, 2),
        recruiter_preference=round(rec_pref, 2),
        final_score=final_score_scaled
    )
