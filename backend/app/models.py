from pydantic import BaseModel, Field
from typing import List, Optional, Dict

class Weights(BaseModel):
    semantic_similarity: float = 0.35
    experience_match: float = 0.20
    project_relevance: float = 0.15
    education_fit: float = 0.10
    behavioral_score: float = 0.10
    recruiter_preference: float = 0.10

class Project(BaseModel):
    title: str
    description: str
    technologies: List[str]

class Education(BaseModel):
    degree: str
    school: str
    grad_year: int
    tier: int = 3  # Tier 1 (top tier), Tier 2, Tier 3

class Experience(BaseModel):
    company: str
    role: str
    duration_years: float
    description: str

class BehavioralSignals(BaseModel):
    leadership: float = 0.5
    collaboration: float = 0.5
    problem_solving: float = 0.5

class ScoreBreakdown(BaseModel):
    semantic_similarity: float
    experience_match: float
    project_relevance: float
    education_fit: float
    behavioral_score: float
    recruiter_preference: float
    final_score: float

class CandidateBase(BaseModel):
    id: str
    name: str
    email: str
    phone: str
    role: str
    skills: List[str]
    experience_years: float
    education: List[Education]
    projects: List[Project]
    experience: List[Experience]
    behavioral_signals: BehavioralSignals

class CandidateRanking(BaseModel):
    id: str
    name: str
    role: str
    match_score: float
    experience_years: float
    skills: List[str]
    primary_skills: List[str]
    rank: int
    strengths: List[str]
    recommendation: str
    score_breakdown: ScoreBreakdown

class CandidateDetail(BaseModel):
    id: str
    name: str
    email: str
    phone: str
    role: str
    skills: List[str]
    primary_skills: List[str]
    secondary_skills: List[str]
    experience_years: float
    education: List[Education]
    projects: List[Project]
    experience: List[Experience]
    behavioral_signals: BehavioralSignals
    match_score: float
    rank: int
    score_breakdown: ScoreBreakdown
    why_candidate_fits: str
    strengths: List[str]
    missing_skills: List[str]
    hiring_recommendation: str
    interview_questions: List[str]
    technical_depth: str
    risk_indicators: List[str]
    fraud_indicators: List[str]
    fraud_score: float  # 0 to 1
    interview_readiness: float  # 0 to 1
    confidence_level: str  # High, Medium, Low

class JobDescription(BaseModel):
    id: str
    title: str
    department: str
    location: str
    requirements: str
    salary_range: str
    mandatory_skills: List[str]
    optional_skills: List[str]
    seniority: str  # Junior, Mid, Senior, Lead
    experience_required: float

class ChatMessage(BaseModel):
    sender: str  # 'user' or 'ai'
    text: str
    timestamp: str

class ChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []
    candidate_ids: List[str] = []

class CompareRequest(BaseModel):
    candidate_ids: List[str]
    job_id: str

# Auth Models
class UserSignup(BaseModel):
    name: str
    email: str
    password: str
    role: str = "Recruiter"  # "Recruiter", "Hiring Manager", "Admin"
    company: Optional[str] = "TalentMind Org"

class UserLogin(BaseModel):
    email: str
    password: str

class UserProfile(BaseModel):
    id: str
    name: str
    email: str
    role: str
    company: str
    avatar_initials: str
    created_at: str

class AuthTokenResponse(BaseModel):
    token: str
    user: UserProfile
    message: str

