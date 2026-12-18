"""Render the shared Resume Builder LaTeX layout."""

import re
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import quote, urlsplit

from jinja2 import Environment, FileSystemLoader

from app.schemas.resume import ResumeDraft

_TEMPLATE = Environment(
    loader=FileSystemLoader(Path(__file__).parent),
    autoescape=False,  # Values are escaped for LaTeX before rendering.
).get_template("resume.tex.j2")

_LATEX_ESCAPES = str.maketrans({
    "\\": r"\textbackslash{}",
    "&": r"\&",
    "%": r"\%",
    "$": r"\$",
    "#": r"\#",
    "_": r"\_",
    "{": r"\{",
    "}": r"\}",
    "~": r"\textasciitilde{}",
    "^": r"\textasciicircum{}",
})


def latex_escape(value: str) -> str:
    return re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", value).strip().translate(_LATEX_ESCAPES)


def latex_url(value: str) -> str:
    try:
        url = urlsplit(value)
        if url.scheme not in {"http", "https"} or not url.hostname:
            return ""
    except ValueError:
        return ""
    # Encode TeX grouping and command characters while preserving URL delimiters.
    return quote(url.geturl(), safe=":/?#[]@!$&'()*+,;=%_-.~").replace("%", r"\%").replace("#", r"\#")


def build_context(resume: ResumeDraft) -> dict:
    context = {
        key: latex_escape(getattr(resume, key))
        for key in ("full_name", "email", "phone", "location", "summary")
    }
    context["links"] = [
        {"label": label, "url": url}
        for label, value in (("LinkedIn", resume.linkedin), ("GitHub", resume.github), ("Portfolio", resume.portfolio))
        if (url := latex_url(value))
    ]
    context["skills"] = [skill for value in resume.skills if (skill := latex_escape(value))]
    for section in ("education", "projects", "experience", "certifications"):
        entries = []
        for item in getattr(resume, section):
            entry = {
                key: [bullet for line in value if (bullet := latex_escape(line))]
                if isinstance(value, list) else latex_escape(value)
                for key, value in item.model_dump().items()
            }
            if any(entry.values()):
                entries.append(entry)
        context[section] = entries
    return context


def generate_resume_pdf(resume: ResumeDraft) -> bytes:
    compiler = shutil.which("lualatex")
    if not compiler:
        raise RuntimeError("PDF generation requires LuaLaTeX on the Career Compass server.")

    with TemporaryDirectory(prefix="careercompass-resume-") as directory:
        source = Path(directory) / "resume.tex"
        source.write_text(_TEMPLATE.render(**build_context(resume)), encoding="utf-8")
        try:
            result = subprocess.run(
                [compiler, "-no-shell-escape", "-interaction=nonstopmode", "-halt-on-error", source.name],
                cwd=directory,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                timeout=45,
                check=False,
            )
        except subprocess.TimeoutExpired as exc:
            raise RuntimeError("PDF generation timed out. Try shortening the resume.") from exc
        except OSError as exc:
            raise RuntimeError("Could not start the resume PDF compiler.") from exc
        pdf = source.with_suffix(".pdf")
        if result.returncode or not pdf.is_file():
            raise RuntimeError("Could not compile the resume PDF. Check that the LuaLaTeX template packages are installed.")
        return pdf.read_bytes()
