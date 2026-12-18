# CareerCompass — Render backend deployment

The Render Blueprint at `render.yaml` runs the FastAPI API as a Docker web service. The backend image includes LuaLaTeX for Resume Builder exports.

## 1. Push the project to GitHub

1. Extract the complete CareerCompass ZIP.
2. Create a private GitHub repository (recommended for a project containing application source).
3. Upload the project root, including `render.yaml`, `backend/`, `src/`, `package.json`, and the other existing files.
4. Do not upload `.env`, `backend/.env`, API keys, Supabase service-role credentials, or local virtual environments.

## 2. Create the Render service

1. Sign in to Render and connect your GitHub account.
2. Choose **New → Blueprint** and select the CareerCompass repository.
3. Render reads `render.yaml` and proposes the `careercompass-api` web service.
4. Review the service settings before applying. The Blueprint uses the Free plan as a staging starting point; see the resource warning below before relying on RAG or candidate matching in production.
5. Apply the Blueprint and wait for the first build and deploy to finish.

The Blueprint builds `backend/Dockerfile`, starts Uvicorn on Render's `$PORT`, and checks `/api/v1/health/live`. Sync the Blueprint to apply the Docker runtime to an existing Blueprint-managed service.

## 3. Add the secrets in Render

Open the service's **Environment** page and add the real values for:

- `SUPABASE_URL` — your Supabase project URL.
- `SUPABASE_ANON_KEY` — your Supabase anon/public key.
- `SUPABASE_SERVICE_ROLE_KEY` — server-only service-role key. Never put this in the React frontend or GitHub.
- `GEMINI_API_KEY` — your Gemini API key.
- `CORS_ORIGINS` — the exact HTTPS origin(s) of the browser frontend, comma-separated, with no trailing slash. Example format: `https://your-frontend-domain.example`.

`APP_ENV`, `COOKIE_SAMESITE`, `GEMINI_MODEL`, and the RAG model name are already configured by the Blueprint. Save changes and redeploy if Render does not do so automatically.

## 4. Verify the API

After deployment, replace `<service-name>` with the actual Render service hostname:

- `https://<service-name>.onrender.com/` — API welcome response.
- `https://<service-name>.onrender.com/api/v1/health` — reports whether integrations are configured (not whether remote providers are reachable).
- `https://<service-name>.onrender.com/api/v1/health/live` — liveness probe used by Render.
- `https://<service-name>.onrender.com/api/v1/health/ready` — returns 200 only when the required Supabase settings are present; it checks configuration presence, not a live Supabase connection.

The API docs are intentionally disabled when `APP_ENV=production`.

## 5. Frontend and authentication routing

The React frontend is a separate deployment. Its API client uses same-origin `/api/v1/...` requests when `VITE_API_BASE_URL` is blank. The included Nginx configuration proxies these paths to a Compose service named `backend`, which is suitable for the local Docker Compose setup but is not automatically a Render-to-Render proxy.

Before deploying the frontend, choose and configure a same-origin API proxy (recommended for the current HttpOnly cookie authentication) or a custom-domain arrangement that keeps frontend and API same-site. If the browser calls a different `onrender.com`/Vercel origin directly, configure exact CORS origins and cookie settings deliberately; `SameSite=None; Secure` is required for cross-site cookies, and browser third-party-cookie restrictions can still interfere. Do not assume that setting CORS alone makes cross-site cookies work.

For the current same-origin proxy design, keep `COOKIE_SAMESITE=lax` and proxy `/api/*` through the frontend's own origin to the Render API. Once the frontend host and actual Render hostname are known, configure that proxy and test signup, login, refresh, logout, file upload, and authenticated API calls in a real browser.

Also update Supabase Authentication → URL Configuration with the deployed frontend's Site URL and any required redirect URLs for email confirmation.

## Resource and production notes

- The Free plan is intended only for an initial staging smoke test. Free web services can spin down when idle, and the local sentence-transformers model used by RAG/candidate matching can require substantially more memory and download time than basic API routes. If model loading causes out-of-memory restarts, move to a larger instance before enabling those workflows for users.
- The embedding model is loaded lazily, so ordinary API startup does not prove RAG works. Test the first document upload and candidate-analysis request after deployment.
- Supabase Storage buckets, database migrations, RLS policies, Auth redirect URLs, and Gemini quota/billing must be checked against the actual project. This deployment file does not create or migrate Supabase resources.
- Do not expose the Supabase service-role key or Gemini key in `VITE_*` variables.
- Render deployment requires a Git provider repository connected to the user's Render account. This workspace cannot create or authorize that account connection on the user's behalf.
