
"""Resume PDF generation and authenticated analysis endpoints."""
from __future__ import annotations

from typing import Any
from urllib.parse import quote

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    Response,
    UploadFile,
)

from app.api.auth import require_user
from app.schemas.resume import ResumeAnalysis, ResumeDraft
from app.services.gemini_resume import analyse_with_gemini
from app.services.resume_parser import extract_resume_text
from app.services.resume_pdf import generate_resume_pdf

router = APIRouter(prefix="/resume")


@router.post("/pdf", tags=["Resume builder"], response_class=Response)
def download_resume_pdf(resume: ResumeDraft) -> Response:
    try:
        pdf = generate_resume_pdf(resume)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    name = "".join(char if char.isalnum() or char in "_-" else "_" for char in resume.full_name)
    filename = quote(f"{name}_resume.pdf")
    disposition = f'attachment; filename="{filename}"'
    if "%" in filename:
        disposition = f"attachment; filename*=UTF-8''{filename}"
    return Response(pdf, media_type="application/pdf", headers={"Content-Disposition": disposition})


@router.post("/analyze", tags=["AI resume analysis"], response_model=ResumeAnalysis)
async def analyse_resume(
    file: UploadFile = File(...),
    job_description: str | None = Form(
        default=None,
        max_length=20_000,
    ),
    consent_to_ai_processing: bool = Form(...),
    user: dict[str, Any] = Depends(require_user),
) -> ResumeAnalysis:
    """
    Analyse a PDF/DOCX resume for any authenticated user.

    Account role does not restrict resume analysis.
    File contents are not persisted by this endpoint.
    """

    # Require explicit consent before sending data to Gemini.
    if not consent_to_ai_processing:
        raise HTTPException(
            status_code=400,
            detail=(
                "Consent is required before sending a resume "
                "to Gemini for analysis."
            ),
        )

    # Authentication is enforced through require_user.
    # All authenticated account roles are permitted.

    _, resume_text = await extract_resume_text(file)

    description = (
        job_description.strip()
        if job_description and job_description.strip()
        else None
    )

    return await analyse_with_gemini(
        resume_text,
        description,
    )
