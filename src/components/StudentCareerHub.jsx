import { useCallback, useEffect, useMemo, useState } from "react";
import { browseJobs, listMyApplications, saveAssessmentSnapshot, apiRequest } from "../services/api.js";

const card = { background: "var(--cc-card,#fff)", border: "1px solid var(--cc-border,#e7e5e4)", borderRadius: 18 };
const button = { border: 0, borderRadius: 11, padding: "10px 14px", background: "#315f56", color: "#fff", fontWeight: 750, cursor: "pointer", fontSize: "0.75rem" };
const muted = { color: "var(--cc-muted,#78716c)" };

function Stat({ label, value, detail }) {
  return <article style={{ ...card, padding: 17, minWidth: 0 }}><div style={{ ...muted, fontSize: "0.625rem", fontWeight: 800, letterSpacing: ".1em" }}>{label}</div><strong style={{ display: "block", fontSize: "1.8125rem", letterSpacing: "-.04em", marginTop: 5 }}>{value}</strong>{detail && <p style={{ ...muted, fontSize: "0.6875rem", marginTop: 3 }}>{detail}</p>}</article>;
}

export default function StudentCareerHub({ account, assessmentSnapshot, onNavigate }) {
  const [snapshot, setSnapshot] = useState(null);
  const [snapshotUpdatedAt, setSnapshotUpdatedAt] = useState(null);
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const name = account?.profile?.full_name || account?.user?.email?.split("@")[0] || "there";

  const load = useCallback(async () => {
    setLoading(true); setNotice("");
    const results = await Promise.allSettled([
      apiRequest("/api/v1/assessments/snapshot"), listMyApplications(), browseJobs({ limit: 8 }),
    ]);
    if (results[0].status === "fulfilled") { setSnapshot(results[0].value?.assessment_data || null); setSnapshotUpdatedAt(results[0].value?.updated_at || null); }
    if (results[1].status === "fulfilled") setApplications(results[1].value || []);
    if (results[2].status === "fulfilled") setJobs(results[2].value || []);
    const failures = results.filter((item) => item.status === "rejected");
    if (failures.length) setNotice(failures.map((item) => item.reason?.message || "Some dashboard information could not be loaded.").join(" · "));
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const assessmentReady = Object.keys(assessmentSnapshot?.career_scores || {}).length + Object.keys(assessmentSnapshot?.course_scores || {}).length > 0;
  const careerResults = useMemo(() => snapshot?.career_results || assessmentSnapshot?.career_results || [], [snapshot, assessmentSnapshot]);
  const courseResults = useMemo(() => snapshot?.course_results || assessmentSnapshot?.course_results || [], [snapshot, assessmentSnapshot]);
  const statusCounts = useMemo(() => applications.reduce((counts, item) => { const key = item.status || "submitted"; counts[key] = (counts[key] || 0) + 1; return counts; }, {}), [applications]);

  async function saveLatest() {
    if (!assessmentReady) { setNotice("Complete a career or course assessment first."); return; }
    setSaving(true); setNotice("");
    try { await saveAssessmentSnapshot(assessmentSnapshot); await load(); setNotice("Your latest assessment results are now saved to your student profile."); }
    catch (error) { setNotice(error.message || "Could not save assessment results."); }
    finally { setSaving(false); }
  }

  return <main style={{ maxWidth: 1120, margin: "0 auto", padding: "8px 0 36px", color: "var(--cc-text,#292524)" }}>
    <div style={{ ...muted, fontSize: "0.6875rem", fontWeight: 800, letterSpacing: ".14em" }}>CAREERCOMPASS · YOUR CAREER HUB</div>
    <header style={{ margin: "9px 0 22px", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 15, flexWrap: "wrap" }}>
      <div><h1 style={{ fontSize: "clamp(1.75rem, calc(4vw * var(--cc-text-scale, 1)), 2.375rem)", letterSpacing: "-.045em" }}>A clearer next step, {name}.</h1><p style={{ ...muted, fontSize: "0.875rem", marginTop: 7, lineHeight: 1.6 }}>Your assessments, opportunities and applications in one place.</p></div>
      <button style={button} onClick={load} disabled={loading}>↻ Refresh overview</button>
    </header>
    {notice && <div role="status" style={{ ...card, padding: 12, marginBottom: 14, fontSize: "0.75rem" }}>{notice}</div>}
    <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 10, marginBottom: 17 }}>
      <Stat label="SAVED ASSESSMENT" value={snapshot ? "Ready" : "Not saved"} detail={snapshotUpdatedAt ? `Updated ${new Date(snapshotUpdatedAt).toLocaleDateString()}` : "Save your latest test results"}/>
      <Stat label="JOB APPLICATIONS" value={applications.length} detail="Applications submitted"/>
      <Stat label="IN REVIEW" value={(statusCounts.reviewing || 0) + (statusCounts.shortlisted || 0) + (statusCounts.interview || 0)} detail="Review, shortlist or interview"/>
      <Stat label="OPEN OPPORTUNITIES" value={jobs.length} detail="Recently published vacancies"/>
    </section>
    <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 13, marginBottom: 14 }}>
      <article style={{ ...card, padding: 19 }}>
        <div style={{ ...muted, fontSize: "0.625rem", fontWeight: 800, letterSpacing: ".12em" }}>YOUR ASSESSMENT PROFILE</div>
        <h2 style={{ fontSize: "1.1875rem", margin: "7px 0" }}>Build from what you know.</h2>
        <p style={{ ...muted, fontSize: "0.75rem", lineHeight: 1.65 }}>{snapshot ? "Your saved assessment can now support eligibility checks and personalised career conversations." : "Save your latest career and course assessment results so Eligibility & Fit and your AI Mentor can use them."}</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
          <button style={button} onClick={saveLatest} disabled={saving || !assessmentReady}>{saving ? "Saving…" : "Save latest results"}</button>
          <button style={{ ...button, background: "#e9eee9", color: "#315f56" }} onClick={() => onNavigate("assessment")}>Take career test</button>
        </div>
      </article>
      <article style={{ ...card, padding: 19 }}>
        <div style={{ ...muted, fontSize: "0.625rem", fontWeight: 800, letterSpacing: ".12em" }}>YOUR NEXT STEPS</div>
        <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
          {[
            ["01", "Review your course and job eligibility", "eligibility"],
            ["02", "Improve your resume for a target role", "resume"],
            ["03", "Ask your AI career mentor", "mentor"],
          ].map(([number, label, target]) => <button key={target} onClick={() => onNavigate(target)} style={{ border: "1px solid var(--cc-border,#e7e5e4)", background: "transparent", borderRadius: 12, padding: 11, display: "flex", alignItems: "center", gap: 11, textAlign: "left", color: "inherit", cursor: "pointer" }}><span style={{ color: "#315f56", fontSize: "0.6875rem", fontWeight: 850 }}>{number}</span><span style={{ flex: 1, fontSize: "0.75rem", fontWeight: 700 }}>{label}</span><span style={muted}>↗</span></button>)}
        </div>
      </article>
    </section>
    <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 13 }}>
      <article style={{ ...card, padding: 19 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}><h2 style={{ fontSize: "1.0625rem" }}>Career directions</h2><button onClick={() => onNavigate("results")} style={{ ...button, padding: "7px 10px", background: "#e9eee9", color: "#315f56" }}>View results</button></div>
        {careerResults.length ? careerResults.slice(0, 4).map((item, index) => <div key={`${item.career || item.Career_name || index}`} style={{ borderTop: "1px solid var(--cc-border,#e7e5e4)", padding: "11px 0 0", marginTop: 11 }}><strong style={{ fontSize: "0.8125rem" }}>{item.career || item.Career_name || "Career option"}</strong><span style={{ ...muted, float: "right", fontSize: "0.6875rem" }}>{item.match != null ? `${Math.round(item.match)}% match` : "Assessment result"}</span></div>) : <p style={{ ...muted, fontSize: "0.75rem", lineHeight: 1.6, marginTop: 12 }}>Complete your career assessment to see your strongest career directions here.</p>}
      </article>
      <article style={{ ...card, padding: 19 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}><h2 style={{ fontSize: "1.0625rem" }}>Course directions</h2><button onClick={() => onNavigate("abroad")} style={{ ...button, padding: "7px 10px", background: "#e9eee9", color: "#315f56" }}>Explore courses</button></div>
        {courseResults.length ? courseResults.slice(0, 4).map((item, index) => <div key={`${item.course || item.degree_name || index}`} style={{ borderTop: "1px solid var(--cc-border,#e7e5e4)", padding: "11px 0 0", marginTop: 11 }}><strong style={{ fontSize: "0.8125rem" }}>{item.course || item.degree_name || "Course option"}</strong><span style={{ ...muted, float: "right", fontSize: "0.6875rem" }}>{item.match != null ? `${Math.round(item.match)}% match` : "Assessment result"}</span></div>) : <p style={{ ...muted, fontSize: "0.75rem", lineHeight: 1.6, marginTop: 12 }}>Complete your course assessment to see suitable study directions.</p>}
      </article>
      <article style={{ ...card, padding: 19 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}><h2 style={{ fontSize: "1.0625rem" }}>Recent applications</h2><button onClick={() => onNavigate("opportunities")} style={{ ...button, padding: "7px 10px", background: "#e9eee9", color: "#315f56" }}>Find jobs</button></div>
        {loading ? <p style={{ ...muted, fontSize: "0.75rem", marginTop: 12 }}>Loading your applications…</p> : applications.length ? applications.slice(0, 4).map((item) => <div key={item.id} style={{ borderTop: "1px solid var(--cc-border,#e7e5e4)", padding: "11px 0 0", marginTop: 11, display: "flex", justifyContent: "space-between", gap: 8 }}><div><strong style={{ fontSize: "0.75rem" }}>{item.jobs?.title || "Job application"}</strong><p style={{ ...muted, fontSize: "0.625rem", marginTop: 3 }}>{item.jobs?.companies?.name || "Company"}</p></div><span style={{ fontSize: "0.625rem", fontWeight: 800, color: "#315f56", textTransform: "capitalize" }}>{item.status}</span></div>) : <p style={{ ...muted, fontSize: "0.75rem", lineHeight: 1.6, marginTop: 12 }}>Your applications will appear here after you apply to a vacancy.</p>}
      </article>
    </section>
    <p style={{ ...muted, fontSize: "0.625rem", lineHeight: 1.6, marginTop: 16 }}>Career and course directions reflect the assessment data currently available in your account. They are guidance, not a guarantee of admission or employment.</p>
  </main>;
}
