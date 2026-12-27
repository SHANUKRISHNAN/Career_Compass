const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

async function sendRequest(path, options = {}) {
  return fetch(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`, {
    ...options,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(options.body && !(options.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
}

async function request(path, options) {
  let response = await sendRequest(path, options);
  const skipRefresh = ["/api/v1/auth/login", "/api/v1/auth/signup", "/api/v1/auth/refresh", "/api/v1/auth/logout"].includes(path);
  if (response.status === 401 && !skipRefresh && !options?.signal?.aborted) {
    const refreshed = await sendRequest("/api/v1/auth/refresh", { method: "POST" });
    if (refreshed.ok) response = await sendRequest(path, options);
  }

  if (!response.ok) {
    let detail = `Request failed with HTTP ${response.status}`;
    try {
      const body = await response.json();
      if (typeof body.detail === "string") detail = body.detail;
      else if (Array.isArray(body.detail)) detail = body.detail.map((item) => item.msg).join("; ");
    } catch {
      // Keep the HTTP status message when the server response is not JSON.
    }
    throw new Error(detail);
  }

  return response;
}

export async function apiRequest(path, options = {}) {
  const response = await request(path, options);
  return response.status === 204 ? null : response.json();
}

export async function generateResumePDF(resume) {
  const response = await request("/api/v1/resume/pdf", {
    method: "POST",
    headers: { Accept: "application/pdf" },
    body: JSON.stringify(resume),
  });
  if (response.headers.get("Content-Type")?.split(";")[0] !== "application/pdf") {
    throw new Error("The server did not return a resume PDF.");
  }
  return response.blob();
}

export function checkBackendHealth() {
  return apiRequest("/api/v1/health");
}

export function analyseResumeUpload(file, jobDescription = "") {
  const form = new FormData();
  form.append("file", file);
  if (jobDescription.trim()) form.append("job_description", jobDescription.trim());
  form.append("consent_to_ai_processing", "true");
  return apiRequest("/api/v1/resume/analyze", { method: "POST", body: form });
}

export { API_BASE_URL };

export function saveAssessmentSnapshot(snapshot) {
  return apiRequest("/api/v1/assessments/snapshot", { method: "PUT", body: JSON.stringify(snapshot) });
}

export function evaluateCourseEligibility(payload) {
  return apiRequest("/api/v1/eligibility/course/evaluate", { method: "POST", body: JSON.stringify(payload) });
}

export function evaluateJobEligibility(payload) {
  return apiRequest("/api/v1/eligibility/job/evaluate", { method: "POST", body: JSON.stringify(payload) });
}


export function browseJobs(filters = {}, options) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, value); });
  return apiRequest(`/api/v1/jobs${params.size ? `?${params.toString()}` : ""}`, options);
}
export function searchExternalJobs({ search, location }, options) {
  const params = new URLSearchParams({ search, location });
  return apiRequest(`/api/v1/jobs/external?${params.toString()}`, options);
}
export function createJob(payload) { return apiRequest("/api/v1/jobs", { method: "POST", body: JSON.stringify(payload) }); }
export function listCompanyJobs() { return apiRequest("/api/v1/jobs/mine"); }
export function updateJob(jobId, payload) { return apiRequest(`/api/v1/jobs/${jobId}`, { method: "PATCH", body: JSON.stringify(payload) }); }
export function deleteJob(jobId) { return apiRequest(`/api/v1/jobs/${jobId}`, { method: "DELETE" }); }
export function applyToJob(jobId, payload) { return apiRequest(`/api/v1/jobs/${jobId}/apply`, { method: "POST", body: JSON.stringify(payload) }); }
export function listMyApplications(options) { return apiRequest("/api/v1/applications/mine", options); }
export function listCompanyApplications() { return apiRequest("/api/v1/company/applications"); }
export function updateApplication(applicationId, payload) { return apiRequest(`/api/v1/company/applications/${applicationId}`, { method: "PATCH", body: JSON.stringify(payload) }); }

export function applyToJobWithResume(jobId, file, coverLetter, consentToAiScreening) {
  const form = new FormData();
  form.append("file", file);
  if (coverLetter?.trim()) form.append("cover_letter", coverLetter.trim());
  form.append("consent_to_ai_screening", consentToAiScreening ? "true" : "false");
  return apiRequest(`/api/v1/jobs/${jobId}/apply-with-resume`, { method: "POST", body: form });
}
export function analyseCandidateMatch(applicationId) {
  return apiRequest(`/api/v1/company/applications/${applicationId}/analyse`, { method: "POST" });
}
export function getApplicationResumeUrl(applicationId) {
  return `${API_BASE_URL}/api/v1/applications/${applicationId}/resume`;
}
