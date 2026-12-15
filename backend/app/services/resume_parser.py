"""Text extraction for supported resume formats."""
from __future__ import annotations

from io import BytesIO
from pathlib import Path

import pymupdf as fitz
from docx import Document
from fastapi import HTTPException, UploadFile

MAX_RESUME_BYTES = 5 * 1024 * 1024
ALLOWED_EXTENSIONS = {".pdf", ".docx"}


async def extract_resume_bytes(filename: str, content: bytes) -> tuple[str, str]:
    filename = Path(filename or "resume").name
    extension = Path(filename).suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=415, detail="Upload a PDF or DOCX resume.")

    if not content:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(content) > MAX_RESUME_BYTES:
        raise HTTPException(status_code=413, detail="Resume files must be 5 MB or smaller.")

    try:
        if extension == ".pdf":
            with fitz.open(stream=content, filetype="pdf") as document:
                text = "\n".join(page.get_text("text") for page in document)
        else:
            document = Document(BytesIO(content))
            paragraphs = [paragraph.text for paragraph in document.paragraphs]
            table_text = [cell.text for table in document.tables for row in table.rows for cell in row.cells]
            text = "\n".join(paragraphs + table_text)
    except Exception as exc:
        raise HTTPException(status_code=400, detail="The file could not be read. Please upload a valid, text-based PDF or DOCX.") from exc

    text = "\n".join(line.strip() for line in text.splitlines() if line.strip())
    if len(text) < 80:
        raise HTTPException(status_code=422, detail="Not enough readable text was found. If this is a scanned PDF, convert it to a text-based PDF first.")
    if len(text) > 60_000:
        text = text[:60_000]
    return filename, text


async def extract_resume_text(upload: UploadFile) -> tuple[str, str]:
    content = await upload.read(MAX_RESUME_BYTES + 1)
    return await extract_resume_bytes(upload.filename or "resume", content)
