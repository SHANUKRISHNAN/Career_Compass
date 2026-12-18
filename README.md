# CareerCompass

CareerCompass is a React + Vite career guidance application with a Python FastAPI backend. Phase 2 adds Supabase authentication, student profiles, company onboarding and an administrator verification queue while preserving the existing assessment engine and career datasets.

## Existing student application

The original React application remains in `src/`, including:

- Career and course assessments
- Advanced career and course analysis
- Career, pathway and study-abroad datasets
- Career exploration, comparison and job-market information
- Resume builder and study planner

The existing assessment calculations have not been moved or replaced. Authentication is optional for the legacy student assessment experience until the later access-control phase.

## Project layout

```text
CareerCompass/
├── src/                         # Existing React application
│   ├── components/               # Auth, student, employer and admin views
│   ├── contexts/AuthContext.jsx  # Shared signed-in account state
│   └── services/api.js           # Cookie-aware API client
├── backend/                      # Python FastAPI service
│   ├── app/api/                  # Health, auth and admin routes
│   ├── app/services/             # Supabase Auth / REST integration
│   └── app/schemas/              # Request validation
│   ├── app/core/config.py
│   ├── app/main.py
│   ├── tests/
│   └── requirements.txt
├── supabase/migrations/          # PostgreSQL, RLS and onboarding RPCs
├── .env.example                  # Browser-safe API URL only
└── package.json
```

## Requirements

- Node.js 20.19+ or 22.12+
- Python 3.12 recommended (Python 3.13 also works with the current backend dependencies)
- npm

## Run the frontend (Windows PowerShell)

From the project root:

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Vite normally serves the frontend at `http://localhost:5173`.

## Run the backend (Windows PowerShell)

In a second terminal:

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API endpoints:

- `http://localhost:8000/` — welcome endpoint
- `http://localhost:8000/api/v1/health` — health and integration configuration status
- `http://localhost:8000/api/v1/health/live` — liveness probe
- `http://localhost:8000/docs` — interactive API docs in development

The frontend's `VITE_API_BASE_URL` defaults to `http://localhost:8000`. Set it in `.env.local` if your API runs elsewhere.

## Resume Builder

Open **Resume Builder** in CareerCompass to create and reopen named drafts and generate a text-based PDF using the shared Resume Builder's LaTeX template. Drafts are saved in the current browser. **Generate PDF** saves the draft and sends its details to the CareerCompass API for on-demand rendering.

For a native backend setup, install TeX Live or MiKTeX and put `lualatex` on the backend process's PATH. The template uses `geometry`, `lmodern`, `enumitem`, `titlesec`, `hyperref`, `xcolor` and `microtype`. The backend Docker image used by Compose and Render includes the compiler and packages.

## Run backend tests

From the `backend` directory:

```powershell
python -m pytest -q
```

## Supabase database and authentication

The Supabase migrations create the user profile, student profile, company and
company membership tables, enable row-level security, and add trusted server-side
company onboarding. See **Phase 2 — Authentication and account management** below
for complete setup instructions.

## Secrets and privacy

- Keep `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` in `backend/.env` or the hosting provider's secret manager only.
- Never put private credentials in a `VITE_` variable; Vite variables are shipped to the browser.
- Do not commit `.env`, `.env.local` or `backend/.env`.

## Phase 1 delivered

- FastAPI application and versioned health endpoints.
- Environment-based settings and configurable CORS.
- Frontend-to-backend health check and integration status screen.
- Supabase schema foundation and initial RLS policies.
- Warm, responsive styling for the new platform screen and a calmer light/dark application palette.

Gemini-powered resume analysis, RAG, eligibility workflows, job posting and AI-assisted candidate comparison are implemented in Phases 3–7. No API keys are committed to this repository.


## Phase 2 — Authentication and account management

Phase 2 adds Supabase Auth through the FastAPI backend. The React app does not
read or store Supabase access tokens: the API sets `HttpOnly` session cookies.

### Configure Supabase

1. Create a Supabase project.
2. In **Project Settings → API**, copy the project URL, anon/public key and
   service-role key. The service-role key is server-only and must never be added
   to a `VITE_` variable or committed to source control.
3. In the Supabase SQL Editor, run these migrations in order:
   - `supabase/migrations/202612010001_initial_platform.sql`
   - `supabase/migrations/202612010002_auth_company_onboarding.sql`
4. In **Authentication → URL Configuration**, set the local Site URL to
   `http://localhost:5173` and add the deployed frontend URL to Redirect URLs.
5. Copy `backend/.env.example` to `backend/.env` and fill in:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
6. Keep `APP_ENV=development` locally. Set `APP_ENV=production` in production
   so session cookies are marked Secure. Set `CORS_ORIGINS` to exact trusted
   frontend origins, without wildcards. Prefer frontend and API custom domains
   on the same site (for example, `app.example.com` and `api.example.com`) so
   `COOKIE_SAMESITE=lax` works. If deploying on unrelated domains, use HTTPS and
   `COOKIE_SAMESITE=none`; browser third-party-cookie restrictions may still apply.

### Authentication features

- Student and company-intent sign-up, email/password sign-in and sign-out.
- Session refresh using the Supabase refresh token held in an HttpOnly cookie.
- `/api/v1/auth/me` for the authenticated profile and account role.
- Student profile update endpoint.
- Company onboarding through a server-only Supabase RPC. Company role and
  owner membership are never assigned by browser-supplied profile fields.
- Company registrations begin with `verification_status = 'pending'`.
- Admin-only company verification queue (`GET /api/v1/admin/companies`) and approve/reject endpoint (`PATCH /api/v1/admin/companies/{id}/verification`).
- Student and company users receive separate landing workspaces; company users do not see student assessment navigation.

### API routes

- `POST /api/v1/auth/signup`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`
- `PATCH /api/v1/auth/me`
- `POST /api/v1/auth/company-onboarding`
- `GET /api/v1/admin/companies`
- `PATCH /api/v1/admin/companies/{id}/verification`

### Important setup notes

- Supabase email confirmation settings determine whether sign-up immediately
  returns a session or asks the user to confirm their email.
- The service-role key bypasses RLS and is used only by the backend for the
  company-onboarding RPC. Protect it as a production secret.
- A company account is not verified merely by registering. A platform admin must review it.
- The existing assessment and career-matching logic remains in the React app.


### Provision the first platform administrator

Do not add an admin role selector to public sign-up. After creating and confirming
your own account, use the Supabase SQL Editor as the trusted project owner to
assign the role to that account by email:

```sql
update public.profiles
set role = 'admin', updated_at = now()
where email = 'your-admin-email@example.com';
```

The Phase 2 migration updates the role-protection trigger so SQL Editor owner
operations are permitted; ordinary authenticated users still cannot change
their own role. Keep the admin account secure and use it only for platform
administration.

## Phase 3 — Gemini AI resume analysis

Students can upload an existing resume for AI analysis from the **AI resume review** panel on the Resume Builder page.

### Install and configure

1. Update the backend dependencies from the `backend` directory:
   `python -m pip install -r requirements.txt`
2. Add a Gemini API key to `backend/.env` as `GEMINI_API_KEY=...`.
3. Keep `GEMINI_MODEL=gemini-3.8-flash` unless you intentionally choose another
   model available to your Google AI Studio project.
4. Restart FastAPI. The platform status page reports whether a Gemini key is
   configured; it never returns the key itself.

### What it does

- Accepts PDF and DOCX files up to 5 MB.
- Extracts text server-side with PyMuPDF and python-docx.
- Sends the extracted text and optional target job description to Gemini.
- Returns a validated structured review: summary, extracted skills, strengths,
  improvement suggestions, education and experience highlights, and optional
  job-description comparison.
- Requires a signed-in student account and explicit consent in the UI.
- Does not persist the uploaded resume or analysis in this phase.

### Privacy and interpretation

The resume text and optional job description are transmitted to Google Gemini
for processing after the user consents. Google's applicable data handling and
retention terms apply. Do not upload a resume unless you are comfortable with
that processing. The upload is held in memory by this API request and is not
written to CareerCompass storage by this endpoint.

The job similarity figure is an AI-generated comparison, not a validated ATS
score, probability of hiring, or eligibility decision. Terms absent from the
resume may simply be omitted from the document; they are not proof the person
lacks those skills. Users should verify the report before acting on it.

### API

`POST /api/v1/resume/analyze` — multipart form fields: `file` (PDF/DOCX),
`job_description` (optional, up to 20,000 characters), and
`consent_to_ai_processing=true`. Requires a signed-in student session.

## Phase 4 — Private RAG knowledge assistant and AI career mentor

Phase 4 replaces the previous "AI Mentor coming soon" page with a student-only
career chat interface and a private document knowledge library. It uses Gemini
for answer generation and a locally executed Sentence Transformers model for
embeddings. The embedding model is `sentence-transformers/all-MiniLM-L6-v2`
(384 dimensions); its first run downloads model weights to the backend machine.

### Database migration

After applying the Phase 1 and Phase 2 migrations, run
`supabase/migrations/202612010004_private_rag_knowledge.sql` in the Supabase SQL
Editor. This migration enables pgvector, creates per-user document and chunk
tables, enables RLS, and creates authenticated RPC functions for storage,
listing, deletion and similarity search. It must be applied before using the
RAG endpoints. Do not disable RLS or expose the service-role key in the browser.

### Install and configure

From `backend/` run:

```powershell
python -m pip install -r requirements.txt
```

Keep `GEMINI_API_KEY` configured in `backend/.env`. The embedding model is
loaded locally on first document upload or document-grounded chat. Internet
access is needed once to download the model weights unless you pre-cache them.

### Student workflow

1. Sign in using a student account.
2. Open **AI Mentor** in the existing CareerCompass navigation.
3. Confirm the AI-processing consent checkbox.
4. Upload a text-based PDF or DOCX (maximum 5 MB).
5. Select one or more of your uploaded documents to ground a question.
6. Ask the mentor. The response includes source filename, retrieved chunk
   number and a short excerpt for each retrieved source.
7. Delete documents from the library when they are no longer needed.

If no documents are selected, the assistant answers using general guidance
and any optional assessment context pasted by the user. Assessment context is
not automatically loaded from the existing browser-only assessment history;
it is explicitly user-supplied in this phase.

### API routes

- `POST /api/v1/knowledge/documents` — authenticated student upload, multipart
  `file` and `consent_to_ai_processing=true`.
- `GET /api/v1/knowledge/documents` — list the current student's documents.
- `DELETE /api/v1/knowledge/documents/{document_id}` — delete an owned document.
- `POST /api/v1/knowledge/chat` — JSON question, selected document IDs, optional
  assessment context, and explicit AI-processing consent.

### Security and limitations

- Document rows and chunks are scoped by `auth.uid()` and RLS. The API uses the
  signed-in user's JWT for Supabase RPC calls; the service-role key is not used
  for document access.
- Upload and chat require explicit consent because extracted document text,
  the question, and retrieved excerpts are sent to Gemini for generation.
- The embedding model runs locally; no paid embedding API is required.
- PDF page numbers are not currently extracted. Sources identify the filename
  and chunk number, not a page number.
- Scanned/image-only PDFs are not OCR-processed in this phase.
- This phase does not persist chat history. Documents remain stored until the
  student deletes them or the account is removed.
- Do not upload highly sensitive documents. Review Google's current API data
  handling terms before enabling this feature for production users.

## Phase 5 — Assessment persistence and eligibility checks

Phase 5 adds a student-owned assessment snapshot and transparent course/job criteria checks.

### Database migration

Run `supabase/migrations/202612010005_assessment_eligibility.sql` in the Supabase SQL editor after the earlier Phase 1, Phase 2 and Phase 4 migrations. The table uses RLS so a signed-in student can only read or update their own snapshot.

### API endpoints

- `PUT /api/v1/assessments/snapshot` — save the current CareerCompass assessment outputs for the signed-in student.
- `GET /api/v1/assessments/snapshot` — retrieve that student's saved snapshot.
- `POST /api/v1/eligibility/course/evaluate` — compare provided student evidence with course criteria.
- `POST /api/v1/eligibility/job/evaluate` — compare provided student evidence with job criteria.

The React Eligibility page sends the existing basic career/course scores, advanced trait summaries, top matches, grades, hobbies and subjects. It does not alter or recalculate the original assessment scores. Course and job criteria, plus supporting evidence such as qualification, exam score, skills and experience, must be supplied from an official admission notice or published job description.

### Important interpretation

This phase implements a deterministic rules engine and transparent weighted skill matching. It is not a trained machine-learning eligibility classifier. Missing evidence is reported as `not_provided`, not treated as a failure. Suitability is shown separately from formal criteria checks. No model predicts admission or hiring outcomes, and the result is decision support only. Training a supervised classifier would require representative, lawfully collected labelled outcomes and a separate validation/bias evaluation process.


## Phase 6 — Company Job Portal

Phase 6 adds company vacancy management and student applications to the same CareerCompass platform. Existing Supabase Auth accounts and verified company onboarding are reused.

### Database migration

Run `supabase/migrations/202612010006_jobs_and_applications.sql` in the Supabase SQL Editor after migrations 001, 002, 004 and 005. This creates `jobs` and `job_applications`, indexes, update timestamps and Row Level Security policies. It also permits jobseekers to see verified company details and recruiters to see the basic identity of applicants to their own vacancies.

### New API routes

- `GET /api/v1/jobs` — student vacancy search (published jobs only)
- `POST /api/v1/jobs` — create a company vacancy (draft allowed before verification; publishing requires verification)
- `GET /api/v1/jobs/mine` — company listings
- `PATCH /api/v1/jobs/{job_id}` — edit or change listing status
- `DELETE /api/v1/jobs/{job_id}` — delete a listing and its applications
- `POST /api/v1/jobs/{job_id}/apply` — student application
- `GET /api/v1/applications/mine` — student's application history
- `GET /api/v1/company/applications` — applications to the company's jobs (verified companies only)
- `PATCH /api/v1/company/applications/{application_id}` — recruiter status update

### Run locally

Backend: `cd backend`, activate your virtual environment, `pip install -r requirements.txt`, then `uvicorn app.main:app --reload --port 8000`. Frontend: in the project root run `npm ci` and `npm run dev`.

Job browsing and applications require student sign-in. Company job management requires a company account. Only verified companies can publish listings or access applicant details. Do not place Supabase service-role credentials in the frontend.


## Phase 7 — AI Recruitment and Candidate Matching

Phase 7 adds an optional private resume attachment to student job applications and a recruiter-triggered comparison report. It reuses the existing Gemini resume extraction service and the locally run `sentence-transformers/all-MiniLM-L6-v2` embedding model. Required-skill coverage (60%), preferred-skill coverage (10%) and semantic similarity (30%) form a transparent comparison score; available weights are normalised when the job omits a skill list. This is not a trained hiring classifier, prediction of job performance or automatic selection/rejection. Analysed applicants are ordered by score for recruiter review, but every applicant remains accessible.

### Apply the Phase 7 migration

After the Phase 6 migration, run `supabase/migrations/202612010007_ai_candidate_matching.sql` in the Supabase SQL Editor. It adds consent and resume metadata, stores the JSON comparison report and creates the private `job-application-resumes` Storage bucket. The bucket has no browser-facing object policies; FastAPI accesses files using the server-only service-role key.

### Student workflow

When applying to a job, a student may attach a PDF or DOCX resume (maximum 5 MB). Attaching a resume requires explicit consent to private storage and AI-assisted processing for that specific application. Existing applications without an attachment remain supported.

### Recruiter workflow

Verified company recruiters can view/download the resume for applications to their own vacancies and choose **Analyse candidate**. The report contains extracted skills, matched/missing listed skills, semantic similarity, summary, education/experience highlights, and qualification/experience evidence checks where the resume provides enough information. Gemini and embeddings are invoked only after the applicant's consent. Recruiters must inspect the original resume and make their own decisions. A missing resume keyword is not proof that the candidate lacks that skill.

### New routes

- `POST /api/v1/jobs/{job_id}/apply-with-resume` — multipart resume attachment and consent.
- `POST /api/v1/company/applications/{application_id}/analyse` — consent-gated AI-assisted comparison.
- `GET /api/v1/applications/{application_id}/resume` — private file access for the applicant or verified company that owns the vacancy.

Configure `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `GEMINI_API_KEY` in `backend/.env`. Install updated backend requirements and restart FastAPI. The first analysis may download embedding model weights if not cached.

## Phase 8 — Student Career Hub and platform analytics

Phase 8 brings the existing student assessment, eligibility, job-application, company recruitment, and platform-admin workflows into role-specific overview dashboards.

### Student Career Hub

- `src/components/StudentCareerHub.jsx` displays the student's saved assessment status, current in-session career/course results, job application counts and statuses, recent applications, and current published vacancies.
- The student explicitly selects **Save latest results** to persist current in-session assessment outputs through `PUT /api/v1/assessments/snapshot`.
- The hub reads `GET /api/v1/assessments/snapshot`, `GET /api/v1/applications/mine`, and `GET /api/v1/jobs?limit=8`.
- The hub does not recalculate assessment scores or represent career/course match outputs as admission or employment guarantees.

### Company recruitment overview

The existing employer workspace now displays application-stage totals (submitted, reviewing, shortlisted, interview, hired, rejected) alongside job and application totals. These are aggregates of the company's own application list, which is already restricted to verified company accounts and their own vacancies.

### Platform-admin overview

- `GET /api/v1/admin/overview` returns aggregate counts for students, companies, pending/verified companies, jobs, published jobs, applications, shortlisted/interview/hired applications, and saved assessment snapshots.
- The endpoint requires an authenticated admin role verified from the server-side profile.
- Counts are fetched server-side with the service-role credential; no service-role key or personal student records are returned to the browser.
- No database migration is required; it uses tables created by earlier phases.

### Validation

From `backend/`, run `pytest -q`. From the project root, run `npm ci`, `npm run build`, and `npm run lint`. The Phase 8 work was syntax-checked for all React/JavaScript source files. A full Vite build could not be run in the build environment because Vite dependencies were not installed and `npm ci` timed out.

## Phase 9 — Production readiness and API hardening

Phase 9 adds defensive API response headers and request correlation IDs. See `PHASE9_IMPLEMENTATION.md` for deployment checks and validation commands.


## Phase 11 — Deployment packaging

See `PHASE11_IMPLEMENTATION.md` for Dockerfiles, Compose setup, Nginx routing, and the readiness endpoint. Use `docker compose up --build` after configuring `backend/.env`.

## Render deployment (Phase 12)

See [RENDER_DEPLOYMENT.md](RENDER_DEPLOYMENT.md) for the Render Blueprint, environment variables, health checks, frontend proxy/authentication requirements, and staging limitations. The repository includes `render.yaml` and `backend/.python-version` for a Python 3.12.10 FastAPI service.
