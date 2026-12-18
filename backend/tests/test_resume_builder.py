import shutil

import pymupdf
import pytest
from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


@pytest.mark.skipif(not shutil.which("lualatex"), reason="Resume PDF compilation needs LuaLaTeX")
def test_resume_pdf_has_reference_sections_and_clickable_links():
    profile_url = "https://example.com/profile?name=Alex%20Thomas&source=resume#projects"
    response = client.post("/api/v1/resume/pdf", json={
        "title": "Internal draft name",
        "full_name": "Alex Thomas",
        "email": "alex@example.com",
        "linkedin": profile_url,
        "portfolio": "javascript:alert(1)",
        "summary": "Worked with C++ & SQL_101.",
        "experience": [{"role": "Data Intern", "organization": "Example Ltd", "bullets": ["Built dashboards"]}],
        "projects": [{"name": "Retail Dashboard", "technologies": "Python", "description": "Compared sales."}],
        "education": [{"qualification": "B.Tech", "institution": "Example Institute", "grade": "8.5"}],
        "skills": ["Python", "SQL"],
        "certifications": [{"name": "Data Analytics", "issuer": "Example Academy"}],
    })

    assert response.status_code == 200, response.text
    assert response.headers["content-type"] == "application/pdf"
    assert response.headers["content-disposition"] == 'attachment; filename="Alex_Thomas_resume.pdf"'
    with pymupdf.open(stream=response.content) as pdf:
        assert len(pdf) == 1
        page = pdf[0]
        text = page.get_text()
        assert text.startswith("Alex Thomas\n")
        assert "Internal draft name" not in text
        assert "Worked with C++ & SQL_101." in text
        assert "Built dashboards" in text
        assert "Technologies: Python" in text
        assert "Grade: 8.5" in text
        assert "Portfolio" not in text
        headings = ["Professional Summary", "Experience", "Projects", "Education", "Skills", "Certifications"]
        positions = [text.index(heading) for heading in headings]
        assert positions == sorted(positions)
        assert [link["uri"] for link in page.get_links()] == [profile_url]


def test_pdf_generation_rejects_blank_names_and_reports_unavailable_compiler(monkeypatch):
    monkeypatch.setattr("app.services.resume_pdf.shutil.which", lambda _: None)

    assert client.post("/api/v1/resume/pdf", json={"full_name": " "}).status_code == 422
    response = client.post("/api/v1/resume/pdf", json={"full_name": "Alex Thomas"})

    assert response.status_code == 503
    assert "requires LuaLaTeX" in response.json()["detail"]
