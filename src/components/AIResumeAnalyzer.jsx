import { useState } from "react";
import { analyseResumeUpload } from "../services/api.js";
import { useAuth } from "../contexts/AuthContext.jsx";

const panel = { background: "var(--cc-panel, #fff)", border: "1px solid var(--cc-border, #e7e1d8)", borderRadius: 18, padding: 20 };
const muted = { color: "var(--cc-muted, #68717d)", fontSize: "0.8125rem", lineHeight: 1.6 };

function ChipList({ items = [], tone = "green" }) {
  if (!items.length) return <p style={muted}>Nothing to show yet.</p>;
  const palette = tone === "amber" ? ["#9a671b", "#fff5df"] : ["#276b53", "#eaf6ef"];
  return <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>{items.map((item, index) => <span key={`${item}-${index}`} style={{ background: palette[1], color: palette[0], borderRadius: 999, padding: "5px 10px", fontSize: "0.75rem" }}>{item}</span>)}</div>;
}

function TextList({ items = [] }) {
  if (!items.length) return <p style={muted}>No items returned.</p>;
  return <ul style={{ margin: "8px 0 0", paddingLeft: 19, color: "var(--cc-text, #27313b)", fontSize: "0.8125rem", lineHeight: 1.8 }}>{items.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>;
}

export default function AIResumeAnalyzer() {
  const { account, loading: authLoading } = useAuth();
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const role = account?.profile?.role;
  const canAnalyse = role === "student";

  async function handleAnalyse(event) {
    event.preventDefault();
    if (!file) { setError("Choose a PDF or DOCX resume first."); return; }
    if (!consent) { setError("Please confirm that you agree to send this resume to Gemini for AI processing."); return; }
    setBusy(true);
    setError("");
    setAnalysis(null);
    try {
      const result = await analyseResumeUpload(file, jobDescription);
      setAnalysis(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Resume analysis failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section style={{ ...panel, marginTop: 18, background: "linear-gradient(135deg, var(--cc-panel, #fff) 0%, var(--cc-soft, #f7f4ee) 100%)" }} aria-labelledby="ai-resume-title">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
        <div>
          <div style={{ color: "#8b6547", fontSize: "0.6875rem", fontWeight: 750, letterSpacing: ".12em", textTransform: "uppercase" }}>CareerCompass intelligence · Phase 3</div>
          <h3 id="ai-resume-title" style={{ margin: "7px 0 5px", color: "var(--cc-text, #27313b)", fontSize: "1.25rem" }}>AI resume review</h3>
          <p style={{ ...muted, margin: 0, maxWidth: 620 }}>Upload an existing resume to get evidence-based feedback, extracted skills and an optional comparison against a target job description.</p>
        </div>
        <span style={{ background: "#eaf3ed", color: "#28684f", borderRadius: 999, padding: "6px 10px", fontSize: "0.6875rem", fontWeight: 700 }}>Gemini-powered</span>
      </div>

      {authLoading ? <p style={muted}>Checking your account…</p> : !account ? (
        <div role="status" style={{ marginTop: 16, padding: 13, borderRadius: 12, background: "#fff5df", color: "#825b19", fontSize: "0.8125rem" }}>Sign in with your student account to use AI resume analysis.</div>
      ) : !canAnalyse ? (
        <div role="status" style={{ marginTop: 16, padding: 13, borderRadius: 12, background: "#fff5df", color: "#825b19", fontSize: "0.8125rem" }}>AI resume analysis is available from student accounts. Switch to a student account to continue.</div>
      ) : (
        <form onSubmit={handleAnalyse} style={{ display: "grid", gap: 13, marginTop: 18 }}>
          <label style={{ display: "grid", gap: 7, color: "var(--cc-text, #27313b)", fontSize: "0.8125rem", fontWeight: 650 }}>
            Resume file <span style={{ color: "var(--cc-muted, #68717d)", fontSize: "0.6875rem", fontWeight: 400 }}>PDF or DOCX · maximum 5 MB</span>
            <input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(event) => { setFile(event.target.files?.[0] || null); setError(""); setAnalysis(null); }} style={{ width: "100%", boxSizing: "border-box", border: "1px dashed var(--cc-border, #d8d0c5)", borderRadius: 12, padding: 13, background: "var(--cc-soft, #f8f6f2)", color: "var(--cc-text, #27313b)" }} />
          </label>
          {file && <div style={{ ...muted, marginTop: -7 }}>Selected: <strong>{file.name}</strong> · {(file.size / 1024).toFixed(0)} KB</div>}
          <label style={{ display: "grid", gap: 7, color: "var(--cc-text, #27313b)", fontSize: "0.8125rem", fontWeight: 650 }}>
            Target job description <span style={{ color: "var(--cc-muted, #68717d)", fontSize: "0.6875rem", fontWeight: 400 }}>Optional – paste the vacancy details for a role-specific comparison</span>
            <textarea rows={5} maxLength={20000} value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} placeholder="Paste the job responsibilities, required skills and qualifications…" style={{ width: "100%", boxSizing: "border-box", border: "1px solid var(--cc-border, #e1dbd2)", borderRadius: 12, padding: 12, resize: "vertical", background: "var(--cc-panel, #fff)", color: "var(--cc-text, #27313b)", font: "inherit", fontSize: "0.8125rem" }} />
          </label>
          <label style={{ display: "flex", alignItems: "flex-start", gap: 9, color: "var(--cc-muted, #68717d)", fontSize: "0.6875rem", lineHeight: 1.55 }}>
            <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} style={{ marginTop: 2 }} />
            I agree to send the uploaded resume and optional job description to Google Gemini for analysis. The CareerCompass API does not save the uploaded file, but Google's data handling and retention terms apply.
          </label>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <button type="submit" disabled={busy || !file || !consent} style={{ border: 0, borderRadius: 999, padding: "11px 19px", background: busy || !file ? "#a6a29b" : "#365f53", color: "white", fontWeight: 700, cursor: busy || !file ? "not-allowed" : "pointer" }}>{busy ? "Reviewing resume…" : "Analyse with AI ↗"}</button>
            <span style={{ ...muted, fontSize: "0.6875rem" }}>Your uploaded file is processed for this request and is not stored by this endpoint.</span>
          </div>
        </form>
      )}

      {error && <div role="alert" style={{ marginTop: 14, padding: 12, borderRadius: 11, background: "#fff0ed", color: "#9b3e32", fontSize: "0.8125rem" }}>{error}</div>}

      {analysis && (
        <div style={{ display: "grid", gap: 15, marginTop: 20, borderTop: "1px solid var(--cc-border, #e7e1d8)", paddingTop: 18 }} aria-live="polite">
          <div>
            <div style={{ color: "#8b6547", fontSize: "0.6875rem", fontWeight: 750, letterSpacing: ".1em", textTransform: "uppercase" }}>Your review</div>
            <p style={{ color: "var(--cc-text, #27313b)", fontSize: "0.875rem", lineHeight: 1.7 }}>{analysis.resume_summary}</p>
            {analysis.job_match?.match_score !== null && analysis.job_match?.match_score !== undefined && <div style={{ display: "inline-flex", alignItems: "baseline", gap: 7, padding: "9px 13px", borderRadius: 12, background: "#edf4ef", color: "#28684f" }}><strong style={{ fontSize: "1.5625rem" }}>{analysis.job_match.match_score}%</strong><span style={{ fontSize: "0.6875rem" }}>estimated job-description similarity</span></div>}
          </div>
          <div><h4 style={{ margin: "0 0 8px", fontSize: "0.8125rem" }}>Skills identified</h4><ChipList items={analysis.extracted_skills} /></div>
          {analysis.job_match?.matched_skills?.length > 0 && <div><h4 style={{ margin: "0 0 8px", fontSize: "0.8125rem" }}>Skills mentioned in both</h4><ChipList items={analysis.job_match.matched_skills} /></div>}
          {analysis.job_match?.missing_skills?.length > 0 && <div><h4 style={{ margin: "0 0 8px", fontSize: "0.8125rem" }}>Job-description terms not found in the resume</h4><ChipList items={analysis.job_match.missing_skills} tone="amber" /><p style={{ ...muted, fontSize: "0.6875rem" }}>These are missing from the document text, not proof that you lack the skills.</p></div>}
          <div><h4 style={{ margin: "0 0 5px", fontSize: "0.8125rem" }}>Strengths</h4><TextList items={analysis.strengths} /></div>
          <div><h4 style={{ margin: "0 0 5px", fontSize: "0.8125rem" }}>Suggested improvements</h4><TextList items={analysis.improvement_suggestions} /></div>
          {analysis.experience_highlights?.length > 0 && <div><h4 style={{ margin: "0 0 5px", fontSize: "0.8125rem" }}>Experience highlights</h4><TextList items={analysis.experience_highlights} /></div>}
          {analysis.education_summary?.length > 0 && <div><h4 style={{ margin: "0 0 5px", fontSize: "0.8125rem" }}>Education</h4><TextList items={analysis.education_summary} /></div>}
          {analysis.job_match?.explanation && <div><h4 style={{ margin: "0 0 5px", fontSize: "0.8125rem" }}>Job comparison</h4><p style={{ ...muted, margin: 0 }}>{analysis.job_match.explanation}</p></div>}
          {analysis.limitations?.length > 0 && <div style={{ padding: 12, borderRadius: 11, background: "var(--cc-soft, #f7f4ee)" }}><h4 style={{ margin: "0 0 5px", fontSize: "0.75rem" }}>Review notes</h4><TextList items={analysis.limitations} /></div>}
          <p style={{ ...muted, fontSize: "0.6875rem", margin: 0 }}>AI feedback is advisory. It is not an official ATS score, hiring decision or guarantee of interview selection. Verify all extracted details before using them.</p>
        </div>
      )}
    </section>
  );
}
