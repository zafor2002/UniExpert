from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

# --- Auth Schemas ---
class UserRegister(BaseModel):
    name: str
    email: str
    password: str
    role: str = "student"
    department: str = "Software Engineering"
    student_id: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user_id: str
    name: str
    email: Optional[str] = None
    department: Optional[str] = "Software Engineering"

class SessionUserResponse(BaseModel):
    user_id: str
    name: str
    email: str
    role: str
    department: str = "Software Engineering"
    is_verified: bool = True
    student_id: Optional[str] = None
    batch: Optional[int] = None
    section: Optional[str] = None
    degree: Optional[str] = None
    skills: List[str] = []
    title: Optional[str] = None
    slots_used: Optional[int] = None
    slots_total: Optional[int] = None

# --- Proposal Schemas ---
class MilestoneIn(BaseModel):
    title: str = Field(min_length=1)
    description: str = ""
    due_date: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")

class MilestoneUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[str] = None
    is_completed: Optional[bool] = None

class ProposalCreate(BaseModel):
    title: str = Field(min_length=1)
    problem_statement: str = Field(min_length=1)
    methodology: Optional[str] = None
    primary_advisor_id: str
    co_advisor_id: Optional[str] = None
    team_members: List[str] = []
    match_score: Optional[int] = Field(default=None, ge=0, le=100)
    milestones: List[MilestoneIn] = []

class ProposalRevision(BaseModel):
    title: Optional[str] = None
    problem_statement: Optional[str] = None
    methodology: Optional[str] = None
    team_members: Optional[List[str]] = None

class ProposalResponse(BaseModel):
    id: str
    title: str
    problem_statement: str
    status: str
    student_id: str
    primary_advisor_id: str
    co_advisor_id: Optional[str]
    created_at: datetime
    methodology: str = ""
    student_name: Optional[str] = None
    advisor_name: Optional[str] = None
    co_advisor_name: Optional[str] = None
    team_members: List[str] = []
    advisor_note: str = ""
    match_score: Optional[int] = None
    sla_deadline: Optional[datetime] = None
    milestones: List[Dict[str, Any]] = []

    class Config:
        from_attributes = True

# --- AI Match & NLP Schemas ---
class EntityExtractRequest(BaseModel):
    title: str
    problem_statement: str

class EntityExtractResponse(BaseModel):
    primary_domain: str
    all_domains: List[str]
    prerequisite_skills: List[str]
    complexity_level: int
    complexity_label: str
    token_count: int

class MatchRequest(BaseModel):
    title: Optional[str] = ""
    problem_statement: str
    team_skills: Optional[List[str]] = []
    required_skills: Optional[List[str]] = None  # student-reviewed skills; extracted from the text if omitted
    skill_weights: Optional[Dict[str, float]] = None  # importance per skill, default 1.0
    department_filter: Optional[str] = None
    min_tier: Optional[int] = None

class ExpertMatchResult(BaseModel):
    id: str
    name: str
    title: str
    department: str
    tier: int
    match_score: int
    semantic_score: int
    skills_score: int = 0
    publication_score: int
    workload_score: int
    co_advisory_score: int
    slots_used: int
    slots_total: int
    status: str
    skills: List[str] = []
    research_areas: List[str] = []
    matched_skills: List[str] = []
    bio: Optional[str] = ""

class CoAdvisorOptimizeRequest(BaseModel):
    primary_advisor_id: str
    required_skills: List[str]
    team_skills: Optional[List[str]] = []

class CoAdvisorCandidate(BaseModel):
    id: str
    name: str
    title: str
    department: str
    is_industry: bool
    synergy_score: int
    gap_skills_covered: List[str]
    all_matching_skills: List[str]
    slots_available: int
    quota_status: str

class CoAdvisorOptimizeResponse(BaseModel):
    required_skills: List[str]
    covered_by_team_and_primary: List[str]
    unaddressed_gap_delta_k: List[str]
    recommended_co_advisors: List[CoAdvisorCandidate]

# --- Chat Schemas ---
class ChatMessageCreate(BaseModel):
    channel_id: str
    content: str

class ChatMessageResponse(BaseModel):
    id: str
    channel_id: str
    sender_id: str
    sender_name: str
    content: str
    timestamp: datetime
    pinned: bool

    class Config:
        from_attributes = True

# --- Consultation Schemas ---
class ConsultationBooking(BaseModel):
    slot_id: str
    agenda: Optional[str] = None

# --- Contribution Endorsement Schemas ---
class MemberRatingItem(BaseModel):
    member_id: str
    member_name: str
    role: str
    points: int = 25
    percentage: float = 25.0
    qualitative_feedback: Optional[str] = ""

class ContributionEndorsementCreate(BaseModel):
    milestone_title: str = Field(min_length=1)
    ratings: List[MemberRatingItem] = Field(min_length=1)
    signature_confirmed: bool = True

class ContributionEndorsementResponse(BaseModel):
    id: str
    proposal_id: str
    supervisor_id: str
    supervisor_name: str
    milestone_title: str
    ratings: List[Dict[str, Any]]
    merkle_block_index: Optional[int] = None
    block_hash: Optional[str] = None
    created_at: datetime

# --- Workspace, profile, consultation and governance ---
class LinkIn(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    url: str = Field(min_length=8, max_length=500)

class EvaluationIn(BaseModel):
    rating: int = Field(ge=1, le=5)
    comment: str = ""

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    department: Optional[str] = None
    # student
    student_id: Optional[str] = None
    batch: Optional[int] = Field(default=None, ge=1, le=999)
    section: Optional[str] = None
    degree: Optional[str] = None
    github: Optional[str] = None
    linkedin: Optional[str] = None
    # advisor
    title: Optional[str] = None
    bio: Optional[str] = None
    office_room: Optional[str] = None
    h_index: Optional[int] = Field(default=None, ge=0, le=300)
    research_areas: Optional[List[str]] = None
    publications: Optional[List[Dict[str, Any]]] = None
    slots_total: Optional[int] = Field(default=None, ge=0, le=15)
    accepting: Optional[bool] = None
    # both
    skills: Optional[List[str]] = None

class SlotIn(BaseModel):
    date: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    start_time: str = Field(pattern=r"^\d{2}:\d{2}$")
    end_time: str = Field(pattern=r"^\d{2}:\d{2}$")

class FacultyGovernanceUpdate(BaseModel):
    tier: Optional[int] = Field(default=None, ge=1, le=3)
    tier_verified: Optional[bool] = None
    slots_total: Optional[int] = Field(default=None, ge=0, le=15)

class QuotaPolicyIn(BaseModel):
    tier1: int = Field(ge=0, le=15)
    tier2: int = Field(ge=0, le=15)
    tier3: int = Field(ge=0, le=15)

class DisputeIn(BaseModel):
    subject: str = Field(min_length=3, max_length=150)
    details: str = Field(min_length=10, max_length=3000)
    proposal_id: Optional[str] = None

class DisputeResolve(BaseModel):
    resolution: str = Field(min_length=3, max_length=2000)

class UserAdminUpdate(BaseModel):
    role: Optional[str] = None
    is_active: Optional[bool] = None

class TaxonomyIn(BaseModel):
    name: str = Field(min_length=1, max_length=60)
    aliases: str = ""
