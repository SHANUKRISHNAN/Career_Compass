"""Company job publishing, external job search, and student applications."""

from __future__ import annotations

import re
from pathlib import Path
from typing import Any
from urllib.parse import quote
from uuid import UUID, uuid4

import httpx
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Response, UploadFile, status

from app.api.auth import require_user
from app.core.config import settings
from app.schemas.jobs import JobCreate, JobUpdate, ApplicationCreate, ApplicationStatusUpdate
from app.services.supabase_auth import rest_select, rest_insert, rest_patch, rest_delete, storage_upload, storage_download, storage_delete
from app.services.resume_parser import extract_resume_bytes, MAX_RESUME_BYTES
from app.services.gemini_resume import analyse_with_gemini
from app.services.embeddings import embed_texts
from app.services.candidate_matching import build_candidate_match_report

router = APIRouter(prefix="", tags=["Jobs and applications"])
RESUME_BUCKET = "job-application-resumes"

async def _profile(user: dict[str, Any]) -> dict[str, Any]:
    rows = await rest_select("profiles", "select=id,role&id=eq." + user["id"], user["_access_token"])
    if not rows:
        raise HTTPException(status_code=403, detail="Your CareerCompass profile is not ready.")
    return rows[0]

async def _student(user: dict[str, Any]) -> dict[str, Any]:
    profile = await _profile(user)
    if profile["role"] != "student":
        raise HTTPException(status_code=403, detail="Student account access is required.")
    return profile

async def _company(user: dict[str, Any], *, must_be_verified: bool = False) -> tuple[dict[str, Any], dict[str, Any]]:
    profile = await _profile(user)
    if profile["role"] != "company":
        raise HTTPException(status_code=403, detail="Company account access is required.")
    memberships = await rest_select("company_members", "select=company_id,member_role,companies(id,name,verification_status)&user_id=eq." + user["id"] + "&limit=1", user["_access_token"])
    if not memberships or not memberships[0].get("companies"):
        raise HTTPException(status_code=403, detail="No company workspace is linked to this account.")
    company = memberships[0]["companies"]
    if must_be_verified and company.get("verification_status") != "verified":
        raise HTTPException(status_code=403, detail="Your company must be verified before publishing jobs or reviewing applicants.")
    return profile, {**company, "member_role": memberships[0].get("member_role")}

@router.get("/jobs")
async def browse_jobs(
    search: str | None = Query(default=None, max_length=100),
    location: str | None = Query(default=None, max_length=120),
    employment_type: str | None = Query(default=None, pattern="^(full_time|part_time|contract|internship|temporary)$"),
    limit: int = Query(default=50, ge=1, le=100),
    user: dict[str, Any] = Depends(require_user),
) -> list[dict[str, Any]]:
    await _student(user)
    query = "select=id,company_id,title,department,description,location,workplace_type,employment_type,experience_min_years,experience_max_years,qualification,required_skills,preferred_skills,salary_min,salary_max,currency,openings,created_at,companies(name,industry,website)&status=eq.published&order=created_at.desc&limit=" + str(limit)
    if search:
        safe = search.replace("%", "").replace("_", "")
        query += "&title=ilike.*" + quote(safe, safe="") + "*"
    if location:
        safe = location.replace("%", "").replace("_", "")
        query += "&location=ilike.*" + quote(safe, safe="") + "*"
    if employment_type:
        query += "&employment_type=eq." + employment_type
    return await rest_select("jobs", query, user["_access_token"])

@router.get("/jobs/external")
async def search_external_jobs(
    search: str = Query(min_length=1, max_length=100),
    location: str = Query(min_length=1, max_length=120),
    user: dict[str, Any] = Depends(require_user),
) -> list[dict[str, Any]]:
    await _student(user)

    search = search.strip()
    location = location.strip()
    if not search or not location:
        raise HTTPException(422, "Enter a job title and location.")

    key = settings.jooble_api_key.get_secret_value().strip()
    if not key:
        raise HTTPException(503, "External job search is currently unavailable.")

    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.post(
                f"https://in.jooble.org/api/{quote(key, safe='')}",
                json={"keywords": search, "location": location},
            )
            response.raise_for_status()
            payload = response.json()
    except (httpx.HTTPError, ValueError):
        raise HTTPException(502, "Could not load jobs from Jooble. Try again later.") from None

    jobs = payload.get("jobs") if isinstance(payload, dict) else None
    if not isinstance(jobs, list) or not all(isinstance(job, dict) for job in jobs):
        raise HTTPException(502, "Jooble returned an invalid job list. Try again later.")
    return jobs

@router.get("/jobs/mine")
async def my_jobs(user: dict[str, Any] = Depends(require_user)) -> list[dict[str, Any]]:
    _, company = await _company(user)
    return await rest_select("jobs", "select=*&company_id=eq." + company["id"] + "&order=created_at.desc", user["_access_token"])

@router.post("/jobs", status_code=status.HTTP_201_CREATED)
async def create_job(payload: JobCreate, user: dict[str, Any] = Depends(require_user)) -> dict[str, Any]:
    _, company = await _company(user, must_be_verified=payload.status == "published")
    data = payload.model_dump()
    if data["experience_max_years"] is not None and data["experience_max_years"] < data["experience_min_years"]:
        raise HTTPException(status_code=422, detail="Maximum experience cannot be lower than minimum experience.")
    if data["salary_min"] is not None and data["salary_max"] is not None and data["salary_max"] < data["salary_min"]:
        raise HTTPException(status_code=422, detail="Maximum salary cannot be lower than minimum salary.")
    data.update({"company_id": company["id"], "created_by": user["id"]})
    rows = await rest_insert("jobs", data, user["_access_token"])
    return rows[0] if rows else {"message": "Job created."}

@router.patch("/jobs/{job_id}")
async def update_job(job_id: UUID, payload: JobUpdate, user: dict[str, Any] = Depends(require_user)) -> dict[str, Any]:
    _, company = await _company(user)
    data = payload.model_dump(exclude_unset=True)
    if data.get("status") == "published" and company.get("verification_status") != "verified":
        raise HTTPException(status_code=403, detail="Your company must be verified before publishing jobs.")
    current_rows = await rest_select("jobs", "select=experience_min_years,experience_max_years,salary_min,salary_max&id=eq." + str(job_id) + "&company_id=eq." + company["id"], user["_access_token"])
    if not current_rows:
        raise HTTPException(status_code=404, detail="Job not found in your company workspace.")
    current = current_rows[0]
    min_exp = data.get("experience_min_years", current.get("experience_min_years", 0))
    max_exp = data.get("experience_max_years", current.get("experience_max_years"))
    min_salary = data.get("salary_min", current.get("salary_min"))
    max_salary = data.get("salary_max", current.get("salary_max"))
    if max_exp is not None and min_exp is not None and max_exp < min_exp:
        raise HTTPException(status_code=422, detail="Maximum experience cannot be lower than minimum experience.")
    if min_salary is not None and max_salary is not None and max_salary < min_salary:
        raise HTTPException(status_code=422, detail="Maximum salary cannot be lower than minimum salary.")
    await rest_patch("jobs", "id=eq." + str(job_id) + "&company_id=eq." + company["id"], data, user["_access_token"])
    rows = await rest_select("jobs", "select=*&id=eq." + str(job_id), user["_access_token"])
    return rows[0] if rows else {"message": "Job updated."}

@router.delete("/jobs/{job_id}", status_code=204)
async def delete_job(job_id: UUID, user: dict[str, Any] = Depends(require_user)) -> None:
    _, company = await _company(user)
    attachments = await rest_select("job_applications", "select=resume_storage_path&job_id=in.(" + str(job_id) + ")", user["_access_token"])
    await rest_delete("jobs", "id=eq." + str(job_id) + "&company_id=eq." + company["id"], user["_access_token"])
    # The database cascade removes applications; remove their private objects too.
    for item in attachments:
        path = item.get("resume_storage_path")
        if path:
            await storage_delete(RESUME_BUCKET, path)

@router.post("/jobs/{job_id}/apply", status_code=201)
async def apply_to_job(job_id: UUID, payload: ApplicationCreate, user: dict[str, Any] = Depends(require_user)) -> dict[str, Any]:
    await _student(user)
    jobs = await rest_select("jobs", "select=id,status,company_id,title&id=eq." + str(job_id) + "&status=eq.published", user["_access_token"])
    if not jobs:
        raise HTTPException(status_code=404, detail="This job is no longer available.")
    rows = await rest_insert("job_applications", {"job_id": str(job_id), "applicant_id": user["id"], "cover_letter": payload.cover_letter}, user["_access_token"])
    return rows[0] if rows else {"message": "Application submitted."}

@router.get("/applications/mine")
async def my_applications(user: dict[str, Any] = Depends(require_user)) -> list[dict[str, Any]]:
    await _student(user)
    return await rest_select("job_applications", "select=id,job_id,status,cover_letter,created_at,updated_at,jobs(title,location,employment_type,companies(name))&applicant_id=eq." + user["id"] + "&order=created_at.desc", user["_access_token"])

@router.get("/company/applications")
async def company_applications(user: dict[str, Any] = Depends(require_user)) -> list[dict[str, Any]]:
    _, company = await _company(user, must_be_verified=True)
    jobs = await rest_select("jobs", "select=id,title&company_id=eq." + company["id"], user["_access_token"])
    if not jobs:
        return []
    ids = ",".join(job["id"] for job in jobs)
    applications = await rest_select("job_applications", "select=id,job_id,applicant_id,status,cover_letter,recruiter_note,resume_file_name,ai_match_report,ai_match_updated_at,created_at,profiles:profiles!job_applications_applicant_id_fkey(full_name,email)&job_id=in.(" + ids + ")&order=created_at.desc", user["_access_token"])
    title_by_id = {job["id"]: job["title"] for job in jobs}
    for item in applications:
        item["job_title"] = title_by_id.get(item["job_id"], "")
    return applications

@router.patch("/company/applications/{application_id}")
async def update_application(application_id: UUID, payload: ApplicationStatusUpdate, user: dict[str, Any] = Depends(require_user)) -> dict[str, str]:
    _, company = await _company(user, must_be_verified=True)
    rows = await rest_select("job_applications", "select=id,job_id&id=eq." + str(application_id), user["_access_token"])
    if not rows:
        raise HTTPException(status_code=404, detail="Application not found.")
    owned = await rest_select("jobs", "select=id&id=eq." + rows[0]["job_id"] + "&company_id=eq." + company["id"], user["_access_token"])
    if not owned:
        raise HTTPException(status_code=404, detail="Application not found in your company workspace.")
    await rest_patch("job_applications", "id=eq." + str(application_id), payload.model_dump(), user["_access_token"])
    return {"message": "Application status updated."}


@router.post("/jobs/{job_id}/apply-with-resume", status_code=201)
async def apply_to_job_with_resume(
    job_id: UUID,
    file: UploadFile = File(...),
    cover_letter: str | None = Form(default=None, max_length=5000),
    consent_to_ai_screening: bool = Form(...),
    user: dict[str, Any] = Depends(require_user),
) -> dict[str, Any]:
    """Submit an application with a private resume file and explicit AI-screening consent."""
    await _student(user)
    if not consent_to_ai_screening:
        raise HTTPException(status_code=400, detail="Consent is required to store this resume and make it available for AI-assisted screening by the hiring company.")
    jobs = await rest_select("jobs", "select=id,status,company_id,title&id=eq." + str(job_id) + "&status=eq.published", user["_access_token"])
    if not jobs:
        raise HTTPException(status_code=404, detail="This job is no longer available.")
    content = await file.read(MAX_RESUME_BYTES + 1)
    filename, _ = await extract_resume_bytes(file.filename or "resume", content)
    application_id = uuid4()
    suffix = Path(filename).suffix.lower()
    safe_name = re.sub(r"[^a-zA-Z0-9._-]+", "_", Path(filename).name)[:120] or ("resume" + suffix)
    storage_path = f"{user['id']}/{application_id}/{safe_name}"
    mime = "application/pdf" if suffix == ".pdf" else "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    await storage_upload(RESUME_BUCKET, storage_path, content, mime)
    try:
        application_rows = await rest_insert("job_applications", {
            "id": str(application_id), "job_id": str(job_id), "applicant_id": user["id"],
            "cover_letter": cover_letter, "consent_to_ai_screening": True,
            "resume_storage_path": storage_path, "resume_file_name": safe_name, "resume_content_type": mime,
        }, user["_access_token"])
        if not application_rows:
            raise HTTPException(status_code=502, detail="The application could not be created.")
    except Exception:
        from app.services.supabase_auth import storage_delete
        await storage_delete(RESUME_BUCKET, storage_path)
        raise
    application = application_rows[0]
    return {"id": application["id"], "job_id": str(job_id), "status": application.get("status", "submitted"), "resume_file_name": safe_name, "message": "Application and resume submitted."}


async def _owned_company_application(application_id: UUID, user: dict[str, Any]) -> tuple[dict[str, Any], dict[str, Any]]:
    _, company = await _company(user, must_be_verified=True)
    rows = await rest_select("job_applications", "select=id,job_id,applicant_id,resume_storage_path,resume_file_name,consent_to_ai_screening,ai_match_report&id=eq." + str(application_id), user["_access_token"])
    if not rows:
        raise HTTPException(status_code=404, detail="Application not found.")
    application = rows[0]
    owned = await rest_select("jobs", "select=id,title,description,required_skills,preferred_skills,qualification,experience_min_years,experience_max_years&id=eq." + application["job_id"] + "&company_id=eq." + company["id"], user["_access_token"])
    if not owned:
        raise HTTPException(status_code=404, detail="Application not found in your company workspace.")
    return application, owned[0]


@router.post("/company/applications/{application_id}/analyse")
async def analyse_candidate_match(application_id: UUID, user: dict[str, Any] = Depends(require_user)) -> dict[str, Any]:
    """Create an evidence-based candidate/job comparison; never makes a hiring decision."""
    application, job = await _owned_company_application(application_id, user)
    if not application.get("consent_to_ai_screening"):
        raise HTTPException(status_code=403, detail="The applicant has not consented to AI-assisted resume screening.")
    if not application.get("resume_storage_path"):
        raise HTTPException(status_code=404, detail="This application has no resume attachment.")
    content = await storage_download(RESUME_BUCKET, application["resume_storage_path"])
    filename = application.get("resume_file_name") or "resume.pdf"
    _, resume_text = await extract_resume_bytes(filename, content)
    job_description = "\n".join([
        job.get("title", ""), job.get("description", ""),
        "Required skills: " + ", ".join(job.get("required_skills") or []),
        "Preferred skills: " + ", ".join(job.get("preferred_skills") or []),
        "Qualification: " + (job.get("qualification") or "Not specified"),
    ])
    analysis = await analyse_with_gemini(resume_text, job_description)
    semantic_text = " ".join([analysis.resume_summary, *analysis.extracted_skills, *analysis.experience_highlights, *analysis.education_summary])[:12000]
    vectors = embed_texts([semantic_text or resume_text[:12000], job_description[:12000]])
    semantic = sum(a * b for a, b in zip(vectors[0], vectors[1])) if len(vectors) == 2 else 0.0
    report = build_candidate_match_report(analysis, job, semantic)
    await rest_patch("job_applications", "id=eq." + str(application_id), {"ai_match_report": report}, user["_access_token"])
    return report


@router.get("/applications/{application_id}/resume")
async def download_application_resume(application_id: UUID, user: dict[str, Any] = Depends(require_user)) -> Response:
    """Stream a private resume only to its owner or the verified company owning the vacancy."""
    profiles = await rest_select("profiles", "select=role&id=eq." + user["id"], user["_access_token"])
    if not profiles:
        raise HTTPException(status_code=403, detail="Account profile is unavailable.")
    rows = await rest_select("job_applications", "select=id,job_id,applicant_id,resume_storage_path,resume_file_name&id=eq." + str(application_id), user["_access_token"])
    if not rows:
        raise HTTPException(status_code=404, detail="Application not found.")
    application = rows[0]
    allowed = profiles[0].get("role") == "student" and application["applicant_id"] == user["id"]
    if profiles[0].get("role") == "company":
        _, company = await _company(user, must_be_verified=True)
        owned = await rest_select("jobs", "select=id&id=eq." + application["job_id"] + "&company_id=eq." + company["id"], user["_access_token"])
        allowed = bool(owned)
    if not allowed:
        raise HTTPException(status_code=404, detail="Resume not found.")
    if not application.get("resume_storage_path"):
        raise HTTPException(status_code=404, detail="No resume was attached to this application.")
    content = await storage_download(RESUME_BUCKET, application["resume_storage_path"])
    filename = re.sub(r"[^a-zA-Z0-9._-]+", "_", application.get("resume_file_name") or "resume.pdf")
    media = "application/pdf" if filename.lower().endswith(".pdf") else "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    return Response(content=content, media_type=media, headers={"Content-Disposition": f'{"inline" if media == "application/pdf" else "attachment"}; filename="{filename}"', "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff"})
