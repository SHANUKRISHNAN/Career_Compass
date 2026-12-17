import os
import shutil
import subprocess
import uuid
from pathlib import Path
from jinja2 import Environment, FileSystemLoader
from django.conf import settings
from .latex_utils import latex_escape, safe_url

BASE_DIR = Path(settings.BASE_DIR)
TEMPLATE_DIR = BASE_DIR / "resumes" / "templates" / "latex"
GENERATED_DIR = (BASE_DIR / os.getenv("GENERATED_DIR", "generated")).resolve()
COMPILER = os.getenv("LATEX_COMPILER", "lualatex")

env = Environment(
    loader=FileSystemLoader(str(TEMPLATE_DIR)),
    autoescape=False,
    block_start_string="{%", block_end_string="%}",
    variable_start_string="{{", variable_end_string="}}",
    comment_start_string="{#", comment_end_string="#}",
)


def clean_item(item):
    output = {}
    for key, value in item.items():
        if isinstance(value, list):
            output[key] = [latex_escape(x) for x in value if str(x).strip()]
        else:
            output[key] = latex_escape(value)
    return output


def build_context(resume):
    context = {
        key: latex_escape(getattr(resume, key, ""))
        for key in ("full_name", "email", "phone", "location", "summary")
    }
    context["links"] = [
        {"label": label, "url": safe_url(getattr(resume, field, ""))}
        for label, field in (
            ("LinkedIn", "linkedin"), ("GitHub", "github"), ("Portfolio", "portfolio")
        )
        if safe_url(getattr(resume, field, ""))
    ]
    for field in ("education", "projects", "experience", "certifications"):
        context[field] = [clean_item(item) for item in getattr(resume, field, [])]
    context["skills"] = [latex_escape(s) for s in resume.skills if str(s).strip()]
    return context


def pdf_download_name(resume):
    safe_name = "".join(
        char if char.isalnum() or char in ("_", "-") else "_"
        for char in (resume.full_name or "resume")
    )
    return f"{safe_name}_resume.pdf"


def generate_pdf(resume):
    compiler_path = shutil.which(COMPILER)
    if not compiler_path:
        raise RuntimeError(
            f"'{COMPILER}' was not found. Install MiKTeX or TeX Live and add it to PATH."
        )

    GENERATED_DIR.mkdir(parents=True, exist_ok=True)
    job_dir = GENERATED_DIR / uuid.uuid4().hex
    job_dir.mkdir(parents=True, exist_ok=False)

    template = env.get_template("resume.tex.j2")
    (job_dir / "resume.tex").write_text(
        template.render(**build_context(resume)), encoding="utf-8"
    )

    try:
        result = subprocess.run(
            [compiler_path, "-interaction=nonstopmode", "-halt-on-error",
             "-file-line-error", "resume.tex"],
            cwd=job_dir, capture_output=True, text=True, timeout=45, check=False
        )
    except subprocess.TimeoutExpired as exc:
        shutil.rmtree(job_dir, ignore_errors=True)
        raise RuntimeError("PDF compilation timed out. Shorten the resume and retry.") from exc

    pdf_path = job_dir / "resume.pdf"
    if result.returncode != 0 or not pdf_path.exists():
        log = (result.stdout or "") + "\n" + (result.stderr or "")
        shutil.rmtree(job_dir, ignore_errors=True)
        raise RuntimeError("LaTeX compilation failed: " + log[-1000:])
    return pdf_path
