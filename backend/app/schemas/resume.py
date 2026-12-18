"""Resume builder inputs and AI analysis results."""
from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints


ResumeText = Annotated[str, StringConstraints(strip_whitespace=True, max_length=4000)]


class EducationEntry(BaseModel):
    qualification: ResumeText = ""
    institution: ResumeText = ""
    field: ResumeText = ""
    dates: ResumeText = ""
    grade: ResumeText = ""


class ResumeHighlights(BaseModel):
    dates: ResumeText = ""
    description: ResumeText = ""
    bullets: list[ResumeText] = Field(default_factory=list, max_length=80)


class ProjectEntry(ResumeHighlights):
    name: ResumeText = ""
    technologies: ResumeText = ""


class ExperienceEntry(ResumeHighlights):
    role: ResumeText = ""
    organization: ResumeText = ""
    location: ResumeText = ""


class CertificationEntry(BaseModel):
    name: ResumeText = ""
    issuer: ResumeText = ""
    date: ResumeText = ""


class ResumeDraft(BaseModel):
    title: ResumeText = Field(default="My Resume", max_length=120)
    full_name: ResumeText = Field(min_length=1, max_length=160)
    email: ResumeText = Field(default="", max_length=254)
    phone: ResumeText = Field(default="", max_length=60)
    location: ResumeText = Field(default="", max_length=160)
    linkedin: ResumeText = Field(default="", max_length=2048)
    github: ResumeText = Field(default="", max_length=2048)
    portfolio: ResumeText = Field(default="", max_length=2048)
    summary: ResumeText = ""
    education: list[EducationEntry] = Field(default_factory=list, max_length=40)
    skills: list[ResumeText] = Field(default_factory=list, max_length=200)
    projects: list[ProjectEntry] = Field(default_factory=list, max_length=40)
    experience: list[ExperienceEntry] = Field(default_factory=list, max_length=40)
    certifications: list[CertificationEntry] = Field(default_factory=list, max_length=40)


class JobMatch(BaseModel):
    match_score: int | None = Field(default=None, ge=0, le=100)
    matched_skills: list[str] = Field(default_factory=list)
    missing_skills: list[str] = Field(default_factory=list)
    relevant_experience: list[str] = Field(default_factory=list)
    explanation: str = ""


class ResumeAnalysis(BaseModel):
    resume_summary: str = ""
    extracted_skills: list[str] = Field(default_factory=list)
    strengths: list[str] = Field(default_factory=list)
    improvement_suggestions: list[str] = Field(default_factory=list)
    experience_highlights: list[str] = Field(default_factory=list)
    education_summary: list[str] = Field(default_factory=list)
    highest_qualification: str | None = None
    total_experience_years: float | None = Field(default=None, ge=0, le=60)
    job_match: JobMatch = Field(default_factory=JobMatch)
    limitations: list[str] = Field(default_factory=list)
