# AI Resume Builder

Standalone project. It is not connected to Career Compass.

## Stack
- FastAPI with Uvicorn for the resume API
- Django for the existing admin, ORM, and migrations
- SQLite for local development
- HTML, CSS, vanilla JavaScript frontend
- Jinja2-rendered LaTeX template compiled with LuaLaTeX
- PyMuPDF planned for PDF text extraction/validation

## Requirements
- Python 3.10+
- MiKTeX or TeX Live with `lualatex` available on PATH for PDF generation

## Windows PowerShell setup

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
python manage.py migrate
python -m uvicorn config.asgi:application --reload
```

If activation is blocked:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

Or skip activation and use `.\.venv\Scripts\python.exe` for each command.

Open http://127.0.0.1:8000 for the editor or http://127.0.0.1:8000/admin/ for Django admin. The server uses the existing `db.sqlite3` and Django admin accounts. Use `python manage.py createsuperuser` to create an admin account if needed.

The existing `python manage.py runserver` command also serves the FastAPI backend through WSGI.

Run `python manage.py test` to check the FastAPI endpoints, editor, and admin against a temporary test database.

## API
- `GET /api/` — API root
- `GET /api/resumes/` — list
- `POST /api/resumes/` — create
- `GET /api/resumes/{id}/` — retrieve
- `PUT /api/resumes/{id}/` — update
- `PATCH /api/resumes/{id}/` — partial update
- `DELETE /api/resumes/{id}/` — delete
- `POST /api/resumes/{id}/generate_pdf/` — generate PDF

The initial local starter deliberately has no authentication. Do not expose it publicly or use it for multiple users until authentication, ownership permissions, secure file handling, and deployment hardening are added.

## Template and licensing
The visual direction is based on Harshibar's resume template:
https://github.com/harshibar/resume

This project currently uses an independently written, simplified LaTeX layout inspired by the clean, single-column visual style; it does not copy the original template source. The referenced repository identifies its template as MIT-licensed. If original source is incorporated later, verify the current license and preserve required notices and attribution.

ATS parsing varies between products. The layout aims for a simple, text-based structure but does not guarantee compatibility or an ATS pass.

## Current implementation
- FastAPI resume routes with Django admin and SQLite models
- Resume create/list/retrieve/update/delete API
- Browser-based resume editor
- SQLite persistence
- LaTeX PDF generation endpoint
- Basic LaTeX escaping and HTTP(S)-only links

AI writing, upload/parsing, ATS checks, job-description matching, authentication, and multi-user permissions are future milestones.
