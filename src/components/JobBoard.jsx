import { useEffect, useRef, useState } from "react";
import { useAuth } from "../contexts/AuthContext.jsx";
import { applyToJob, applyToJobWithResume, browseJobs, listMyApplications, searchExternalJobs } from "../services/api.js";

const card = { background: "var(--cc-card,#fff)", border: "1px solid var(--cc-border,#e7e5e4)", borderRadius: 17 };
const control = { width: "100%", padding: "11px 12px", border: "1px solid var(--cc-border,#e7e5e4)", borderRadius: 10, background: "var(--cc-card,#fff)", color: "inherit", font: "inherit", fontSize: "0.8125rem" };
const button = { border: 0, borderRadius: 10, padding: "10px 14px", background: "#315f56", color: "white", fontWeight: 750, cursor: "pointer", fontSize: "0.75rem" };
const money = (min, max, currency) => min == null && max == null ? "Salary not listed" : `${currency || "INR"} ${min == null ? "—" : Number(min).toLocaleString("en-IN")} – ${max == null ? "—" : Number(max).toLocaleString("en-IN")}`;

function salaryLabel(min, max, currency = "INR") {
  const format = (value) => Number(value).toLocaleString("en-IN");
  if (min == null && max == null) return "Salary not listed";
  if (min == null) return `Up to ${currency} ${format(max)}`;
  if (max == null) return `From ${currency} ${format(min)}`;
  return `${currency} ${format(min)} – ${format(max)}`;
}

function ResultsMessage({ children, error = false, retry }) {
  return (
    <div role={error ? "alert" : "status"} style={{ ...card, padding: 16, fontSize: 13 }}>
      {children}
      {retry && <button type="button" style={{ ...secondaryButton, marginLeft: 10 }} onClick={retry}>Retry</button>}
    </div>
  );
}

function CompanyJobCard({ job, applied, checkingApplication, onApply }) {
  const details = [job.location, job.workplace_type, job.employment_type?.replaceAll("_", " ")].filter(Boolean);
  const description = job.description || "";
  return (
    <article style={{ ...card, padding: 17, overflowWrap: "anywhere" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <p style={metadata}>{[job.companies?.name || "Employer", job.department].filter(Boolean).join(" · ")}</p>
          <h2 style={{ fontSize: 18, margin: "5px 0" }}>{job.title}</h2>
          <p style={metadata}>{details.join(" · ")}</p>
        </div>
        <p style={{ ...metadata, fontWeight: 750 }}>{salaryLabel(job.salary_min, job.salary_max, job.currency)}</p>
      </div>
      <p style={{ ...metadata, fontSize: 13, lineHeight: 1.65, margin: "12px 0" }}>
        {description.length > 260 ? `${description.slice(0, 260)}…` : description}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
        {[...new Set(job.required_skills || [])].slice(0, 8).map((skill) => (
          <span key={skill} style={{ background: "var(--cc-soft)", borderRadius: 20, padding: "5px 9px", fontSize: 11 }}>{skill}</span>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <span style={metadata}>
          Experience {job.experience_min_years ?? 0}{job.experience_max_years == null ? "+" : `–${job.experience_max_years}`} years · {job.openings} opening(s)
        </span>
        {applied ? <strong style={{ fontSize: 12 }}>Application submitted</strong> : (
          <button type="button" style={button} disabled={checkingApplication} onClick={() => onApply(job)}>View &amp; apply</button>
        )}
      </div>
    </article>
  );
}

function externalJobLink(link) {
  try {
    const url = new URL(link);
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) return url.href;
  } catch {
    // Skip links that cannot be opened.
  }
  return null;
}

function readJobSnippet(html) {
  const template = document.createElement("template");
  template.innerHTML = html;
  return template.content.textContent.trim();
}

function ExternalJobSearch() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [results, setResults] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const request = useRef(null);

  useEffect(() => () => request.current?.abort(), []);

  async function submitSearch(event) {
    event.preventDefault();
    if (pending) return;
    const query = { search: search.trim(), location: location.trim() };
    if (!query.search || !query.location) {
      setError("Enter a job title and location.");
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setResults(null);
    setError("");
    setPending(true);
    try {
      const jobs = await searchExternalJobs(query, { signal: controller.signal });
      if (!controller.signal.aborted) {
        const listings = new Map();
        for (const job of jobs) {
          const link = externalJobLink(job.link);
          if (link && typeof job.title === "string" && job.title.trim()) {
            listings.set(link, { ...job, link, snippet: typeof job.snippet === "string" ? readJobSnippet(job.snippet) : "" });
          }
        }
        setResults([...listings.values()]);
      }
    } catch (error) {
      if (!controller.signal.aborted) setError(error.message);
    } finally {
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <section aria-label="External job search">
      <p style={{ ...metadata, marginBottom: 10 }}>Search job listings in India through Jooble. Apply on the listing site.</p>
      <form onSubmit={submitSearch} style={filterRow}>
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} aria-label="External job title" placeholder="Job title or keyword" maxLength={100} required style={filterControl} />
        <input type="search" value={location} onChange={(event) => setLocation(event.target.value)} aria-label="External job location" placeholder="City or location in India" maxLength={120} required style={filterControl} />
        <button style={button} disabled={pending}>{pending ? "Searching…" : "Search Jooble"}</button>
      </form>
      {pending && <ResultsMessage>Searching Jooble…</ResultsMessage>}
      {error && <ResultsMessage error>{error}</ResultsMessage>}
      {!error && results?.length === 0 && <ResultsMessage>No matching jobs. Try a broader title or location.</ResultsMessage>}
      {!error && results?.length > 0 && (
        <div style={list}>
          {results.map((job) => (
            <article key={job.link} style={{ ...card, padding: 17, overflowWrap: "anywhere" }}>
              <h2 style={{ fontSize: 18, marginBottom: 5 }}>{job.title}</h2>
              <p style={metadata}>{[job.company, job.location, job.type, job.salary].filter((value) => typeof value === "string" && value.trim()).join(" · ")}</p>
              {job.snippet && <p style={{ ...metadata, fontSize: 13, lineHeight: 1.65, margin: "10px 0" }}>{job.snippet}</p>}
              <a href={job.link} target="_blank" rel="noopener noreferrer" aria-label={`View listing for ${job.title} (opens in a new tab)`} style={{ ...button, display: "inline-block", marginTop: 8, textDecoration: "none" }}>View listing ↗</a>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function ApplicationDialog({ job, onClose, onSubmitted }) {
  const dialog = useRef(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [aiConsent, setAiConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const loadJobs = useCallback(async () => { setLoading(true); try { setJobs(await browseJobs({ search, location, employment_type: employment })); } catch (error) { setNotice(error.message); } finally { setLoading(false); } }, [search, location, employment]);
  const loadApplications = useCallback(async () => { try { setApplications(await listMyApplications()); } catch (error) { setNotice(error.message); } }, []);
  useEffect(() => { const timer = window.setTimeout(loadJobs, 250); return () => window.clearTimeout(timer); }, [loadJobs]);
  useEffect(() => { loadApplications(); }, [loadApplications]);
  const submit = async (event) => { event.preventDefault(); if (!selected) return; setBusy(true); setNotice(""); try { if (resumeFile) { if (!aiConsent) throw new Error("Please consent to private resume storage and AI-assisted screening, or remove the resume attachment."); await applyToJobWithResume(selected.id, resumeFile, coverLetter, aiConsent); } else { await applyToJob(selected.id, { cover_letter: coverLetter.trim() || null }); } setNotice("Your application has been submitted."); setSelected(null); setCoverLetter(""); setResumeFile(null); setAiConsent(false); await loadApplications(); } catch (error) { setNotice(error.message); } finally { setBusy(false); } };
  const appliedIds = new Set(applications.map((item) => item.job_id));
  return <main style={{ maxWidth: 1120, margin: "0 auto", padding: "8px 0 34px", color: "var(--cc-text,#292524)" }}>
    <div style={{ color: "var(--cc-muted,#78716c)", fontSize: "0.6875rem", fontWeight: 800, letterSpacing: ".13em" }}>CAREERCOMPASS · OPPORTUNITIES</div>
    <header style={{ margin: "8px 0 20px" }}><h1 style={{ fontSize: "clamp(1.6875rem, calc(4vw * var(--cc-text-scale, 1)), 2.25rem)", letterSpacing: "-.04em" }}>Find work that fits.</h1><p style={{ color: "var(--cc-muted)", fontSize: "0.875rem", marginTop: 7 }}>Explore opportunities posted by verified companies and keep track of your applications.</p></header>
    <nav style={{ display: "flex", gap: 7, marginBottom: 14 }}><button onClick={() => setTab("discover")} style={{ ...button, background: tab === "discover" ? "#315f56" : "var(--cc-card)", color: tab === "discover" ? "#fff" : "inherit", border: "1px solid var(--cc-border)" }}>Discover jobs</button><button onClick={() => setTab("applications")} style={{ ...button, background: tab === "applications" ? "#315f56" : "var(--cc-card)", color: tab === "applications" ? "#fff" : "inherit", border: "1px solid var(--cc-border)" }}>My applications ({applications.length})</button></nav>
    {notice && <div role="status" style={{ ...card, padding: 12, marginBottom: 12, fontSize: "0.8125rem" }}>{notice}</div>}
    {tab === "discover" && <><section style={{ ...card, padding: 14, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 10, marginBottom: 14 }}><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search job titles" style={control}/><input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City or location" style={control}/><select value={employment} onChange={(e) => setEmployment(e.target.value)} style={control}><option value="">All employment types</option><option value="full_time">Full-time</option><option value="part_time">Part-time</option><option value="contract">Contract</option><option value="internship">Internship</option><option value="temporary">Temporary</option></select></section>
      {loading ? <p>Finding opportunities…</p> : jobs.length === 0 ? <div style={{ ...card, padding: 22 }}><h2>No matching jobs yet</h2><p style={{ color: "var(--cc-muted)", fontSize: "0.8125rem", marginTop: 5 }}>Try a broader title or location. New vacancies from verified companies will appear here.</p></div> : <section style={{ display: "grid", gap: 10 }}>{jobs.map((job) => <article key={job.id} style={{ ...card, padding: 17 }}><div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}><div style={{ flex: 1, minWidth: 220 }}><div style={{ color: "var(--cc-muted)", fontSize: "0.6875rem", fontWeight: 700 }}>{job.companies?.name || "Verified employer"} · {job.department || "Opportunity"}</div><h2 style={{ fontSize: "1.125rem", margin: "5px 0" }}>{job.title}</h2><p style={{ color: "var(--cc-muted)", fontSize: "0.75rem" }}>{job.location} · {job.workplace_type} · {job.employment_type.replaceAll("_"," ")}</p></div><div style={{ fontSize: "0.75rem", fontWeight: 750, color: "#315f56" }}>{money(job.salary_min,job.salary_max,job.currency)}</div></div><p style={{ fontSize: "0.8125rem", lineHeight: 1.65, color: "var(--cc-muted)", margin: "12px 0" }}>{job.description.length > 260 ? `${job.description.slice(0,260)}…` : job.description}</p><div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>{(job.required_skills || []).slice(0,8).map((skill) => <span key={skill} style={{ background: "#edf3ef", color: "#315f56", borderRadius: 20, padding: "5px 9px", fontSize: "0.625rem", fontWeight: 700 }}>{skill}</span>)}</div><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}><span style={{ color: "var(--cc-muted)", fontSize: "0.6875rem" }}>Experience: {job.experience_min_years || 0}{job.experience_max_years == null ? "+" : `–${job.experience_max_years}`} years · {job.openings} opening(s)</span>{appliedIds.has(job.id) ? <span style={{ color: "#287253", fontSize: "0.75rem", fontWeight: 800 }}>Application submitted</span> : <button style={button} onClick={() => { setSelected(job); setResumeFile(null); setCoverLetter(""); setAiConsent(false); }}>View & apply ↗</button>}</div></article>)}</section>}</>}
    {tab === "applications" && <section style={{ display: "grid", gap: 9 }}>{applications.length === 0 ? <div style={{ ...card, padding: 22 }}>You haven't applied to any jobs yet.</div> : applications.map((item) => <article key={item.id} style={{ ...card, padding: 16, display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}><div><strong>{item.jobs?.title || "Job application"}</strong><p style={{ color: "var(--cc-muted)", fontSize: "0.75rem", marginTop: 4 }}>{item.jobs?.companies?.name || "Employer"} · {item.jobs?.location || ""}</p></div><span style={{ color: "#315f56", fontSize: "0.75rem", fontWeight: 800, textTransform: "capitalize" }}>{item.status.replaceAll("_"," ")}</span></article>)}</section>}
    {selected && <div role="dialog" aria-modal="true" aria-labelledby="apply-title" style={{ position: "fixed", inset: 0, zIndex: 300, background: "#17211dcc", display: "grid", placeItems: "center", padding: 16 }}><form onSubmit={submit} style={{ ...card, width: "min(560px,100%)", padding: 20, boxShadow: "0 20px 70px #0003" }}><div style={{ color: "var(--cc-muted)", fontSize: "0.6875rem", fontWeight: 800 }}>APPLICATION</div><h2 id="apply-title" style={{ fontSize: "1.3125rem", margin: "5px 0" }}>{selected.title}</h2><p style={{ color: "var(--cc-muted)", fontSize: "0.75rem" }}>{selected.companies?.name} · {selected.location}</p><p style={{ fontSize: "0.8125rem", lineHeight: 1.6, margin: "13px 0" }}>{selected.description}</p><label style={{ display: "grid", gap: 6, fontSize: "0.75rem", fontWeight: 700 }}>Cover letter (optional)<textarea rows={5} maxLength={5000} value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} placeholder="Briefly introduce yourself and explain your interest…" style={{ ...control, resize: "vertical" }}/></label><label style={{ display: "grid", gap: 6, fontSize: "0.75rem", fontWeight: 700, marginTop: 12 }}>Resume attachment (optional · PDF or DOCX · max 5 MB)<input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(e) => setResumeFile(e.target.files?.[0] || null)} style={{ ...control, padding: 8 }}/></label>{resumeFile && <label style={{ display: "flex", gap: 9, alignItems: "flex-start", fontSize: "0.75rem", lineHeight: 1.55, marginTop: 10 }}><input type="checkbox" checked={aiConsent} onChange={(e) => setAiConsent(e.target.checked)} style={{ marginTop: 2 }}/>I consent to storing this resume privately and allowing the hiring company to request AI-assisted analysis for this application. I understand that AI results are assistive and a recruiter will review my application.</label>}<div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 15 }}><button type="button" onClick={() => setSelected(null)} style={{ ...button, background: "#eee9e2", color: "#3d4542" }}>Cancel</button><button disabled={busy} style={{ ...button, opacity: busy ? .6 : 1 }}>{busy ? "Submitting…" : "Submit application"}</button></div></form></div>}
    <p style={{ color: "var(--cc-muted)", fontSize: "0.6875rem", lineHeight: 1.6, marginTop: 16 }}>Only published listings are shown. Applications are private to you and the hiring company. CareerCompass does not guarantee a response or selection.</p>
  </main>;
  const [error, setError] = useState("");

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    if (resumeFile && !aiConsent) {
      setError("Consent to private resume storage and AI-assisted screening, or remove the resume attachment.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = resumeFile
        ? await applyToJobWithResume(job.id, resumeFile, coverLetter, aiConsent)
        : await applyToJob(job.id, { cover_letter: coverLetter.trim() || null });
      onSubmitted(job, result);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  const label = { display: "grid", gap: 6, fontSize: 12, fontWeight: 700 };
  return (
    <dialog
      ref={dialog}
      aria-labelledby="apply-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      style={{ ...card, margin: "auto", width: "min(560px, calc(100% - 32px))", maxHeight: "calc(100% - 32px)", overflowY: "auto", padding: 20, color: "inherit", boxShadow: "0 20px 70px #0003" }}
    >
      <form onSubmit={submit}>
        <h2 id="apply-title" style={{ fontSize: 21, margin: "5px 0" }}>{job.title}</h2>
        <p style={metadata}>{[job.companies?.name, job.location].filter(Boolean).join(" · ")}</p>
        <p style={{ fontSize: 13, lineHeight: 1.6, margin: "13px 0", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{job.description}</p>
        <label style={label}>
          Cover letter (optional)
          <textarea rows={5} maxLength={5000} value={coverLetter} onChange={(event) => setCoverLetter(event.target.value)} style={{ ...control, resize: "vertical" }} />
        </label>
        <label style={{ ...label, marginTop: 12 }}>
          Resume attachment (optional, PDF or DOCX, up to 5 MB)
          <input type="file" accept=".pdf,.docx" onChange={(event) => { setResumeFile(event.target.files?.[0] || null); setAiConsent(false); }} style={{ ...control, padding: 8 }} />
        </label>
        {resumeFile && (
          <label style={{ display: "flex", gap: 9, alignItems: "flex-start", fontSize: 12, lineHeight: 1.55, marginTop: 10 }}>
            <input type="checkbox" checked={aiConsent} onChange={(event) => setAiConsent(event.target.checked)} />
            I consent to storing this resume privately and allowing the hiring company to request AI-assisted analysis for this application. A recruiter will review my application.
          </label>
        )}
        {error && <p role="alert" style={{ fontSize: 13, fontWeight: 700, marginTop: 12 }}>{error}</p>}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 15 }}>
          <button type="button" disabled={busy} onClick={onClose} style={secondaryButton}>Cancel</button>
          <button disabled={busy} style={button}>{busy ? "Submitting…" : "Submit application"}</button>
        </div>
      </form>
    </dialog>
  );
}

function StudentJobBoard() {
  const [tab, setTab] = useState("discover");
  const [jobs, setJobs] = useState({ items: [], pending: true, error: "" });
  const [jobAttempt, setJobAttempt] = useState(0);
  const [applications, setApplications] = useState(initialApplications);
  const [applicationAttempt, setApplicationAttempt] = useState(0);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [employment, setEmployment] = useState("");
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setJobs({ items: [], pending: true, error: "" });
      try {
        const items = await browseJobs(
          { search: search.trim(), location: location.trim(), employment_type: employment },
          { signal: controller.signal },
        );
        if (!controller.signal.aborted) setJobs({ items, pending: false, error: "" });
      } catch (error) {
        if (!controller.signal.aborted) setJobs({ items: [], pending: false, error: error.message });
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [search, location, employment, jobAttempt]);

  useEffect(() => {
    const controller = new AbortController();
    listMyApplications({ signal: controller.signal }).then(
      (items) => {
        if (!controller.signal.aborted) setApplications({ items, pending: false, error: "" });
      },
      (error) => {
        if (!controller.signal.aborted) setApplications((current) => ({ ...current, pending: false, error: error.message }));
      },
    );
    return () => controller.abort();
  }, [applicationAttempt]);

  function retryApplications() {
    setApplications((current) => ({ ...current, pending: true, error: "" }));
    setApplicationAttempt((attempt) => attempt + 1);
  }

  function applicationSubmitted(job, result) {
    const item = {
      id: result.id || job.id,
      job_id: job.id,
      status: result.status || "submitted",
      jobs: job,
    };
    setApplications((current) => ({ ...current, items: [item, ...current.items.filter((entry) => entry.job_id !== job.id)] }));
    setSelected(null);
    setNotice("Your application has been submitted.");
  }

  const appliedIds = new Set(applications.items.map((item) => item.job_id));

  return (
    <>
      <nav aria-label="Find Jobs sections" style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 14 }}>
        {[
          ["discover", "Company jobs"],
          ["external", "External jobs"],
          ["applications", `My applications${applications.pending || applications.error ? "" : ` (${applications.items.length})`}`],
        ].map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} style={tab === id ? button : secondaryButton}>{label}</button>
        ))}
      </nav>
      {notice && <div role="status" style={{ ...card, padding: 12, marginBottom: 12, fontSize: 13 }}>{notice}</div>}

      {tab === "discover" && (
        <section aria-label="Company jobs">
          <div style={filterRow}>
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Company job title" placeholder="Search job titles" maxLength={100} style={filterControl} />
            <input type="search" value={location} onChange={(event) => setLocation(event.target.value)} aria-label="Company job location" placeholder="City or location" maxLength={120} style={filterControl} />
            <select value={employment} onChange={(event) => setEmployment(event.target.value)} aria-label="Employment type" style={filterControl}>
              <option value="">All employment types</option>
              <option value="full_time">Full-time</option>
              <option value="part_time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
              <option value="temporary">Temporary</option>
            </select>
          </div>
          {jobs.pending && <ResultsMessage>Finding company jobs…</ResultsMessage>}
          {jobs.error && <ResultsMessage error retry={() => setJobAttempt((attempt) => attempt + 1)}>{jobs.error}</ResultsMessage>}
          {!jobs.pending && !jobs.error && jobs.items.length === 0 && <ResultsMessage>No matching company jobs. Try clearing a filter or searching External jobs.</ResultsMessage>}
          {jobs.items.length > 0 && (
            <div style={list}>
              {jobs.items.map((job) => (
                <CompanyJobCard key={job.id} job={job} applied={appliedIds.has(job.id)} checkingApplication={applications.pending} onApply={(job) => { setNotice(""); setSelected(job); }} />
              ))}
            </div>
          )}
        </section>
      )}

      <div hidden={tab !== "external"}><ExternalJobSearch /></div>

      {tab === "applications" && (
        <section aria-label="My applications" style={list}>
          {applications.pending && <ResultsMessage>Loading your applications…</ResultsMessage>}
          {applications.error && <ResultsMessage error retry={retryApplications}>{applications.error}</ResultsMessage>}
          {!applications.pending && !applications.error && applications.items.length === 0 && <ResultsMessage>You haven't applied to any company jobs yet.</ResultsMessage>}
          {applications.items.map((item) => (
            <article key={item.id} style={{ ...card, padding: 16, display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div>
                <strong>{item.jobs?.title || "Job application"}</strong>
                <p style={{ ...metadata, marginTop: 4 }}>{[item.jobs?.companies?.name, item.jobs?.location].filter(Boolean).join(" · ")}</p>
              </div>
              <strong style={{ fontSize: 12, textTransform: "capitalize" }}>{item.status.replaceAll("_", " ")}</strong>
            </article>
          ))}
        </section>
      )}

      {selected && <ApplicationDialog job={selected} onClose={() => setSelected(null)} onSubmitted={applicationSubmitted} />}
    </>
  );
}

export default function JobBoard({ theme }) {
  const { account, loading } = useAuth();
  return (
    <section style={{ "--cc-card": theme.card, "--cc-border": theme.cardBorder, "--cc-muted": theme.textSecondary, "--cc-soft": theme.inputBg, padding: "8px 0 34px" }}>
      <header style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: "clamp(27px,4vw,36px)", letterSpacing: "-.04em" }}>Find Jobs</h1>
        <p style={{ ...metadata, fontSize: 14, marginTop: 7 }}>Browse company and external listings, and track your CareerCompass applications.</p>
      </header>
      {loading ? <ResultsMessage>Checking your account…</ResultsMessage> : account?.profile?.role === "student" ? (
        <StudentJobBoard key={account.user.id} />
      ) : (
        <ResultsMessage>Sign in with a student account to find jobs and track your applications.</ResultsMessage>
      )}
    </section>
  );
}
