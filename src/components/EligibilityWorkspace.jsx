import { useMemo, useState } from "react";
import { evaluateCourseEligibility, evaluateJobEligibility, saveAssessmentSnapshot } from "../services/api.js";

const card = { background: "var(--cc-card, #fff)", border: "1px solid var(--cc-border, #e7e5e4)", borderRadius: 18 };
const split = (value) => value.split(",").map((item) => item.trim()).filter(Boolean);

function ResultPanel({ result }) {
  if (!result) return null;
  const tone = result.decision.includes("does_not") ? "#b45345" : result.decision.includes("needs_more") ? "#a97732" : "#327a72";
  const title = result.decision.replaceAll("_", " ");
  return <section style={{ ...card, padding: 18, marginTop: 16 }} aria-live="polite">
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
      <div><div style={{ color: "var(--cc-muted,#78716c)", fontSize: "0.6875rem", fontWeight: 750, letterSpacing: ".1em", textTransform: "uppercase" }}>Assessment result</div><h2 style={{ fontSize: "1.3125rem", margin: "5px 0" }}>{result.target}</h2></div>
      <span style={{ color: tone, background: `${tone}16`, borderRadius: 30, padding: "7px 11px", fontSize: "0.75rem", fontWeight: 750, textTransform: "capitalize" }}>{title}</span>
    </div>
    <div style={{ display: "flex", gap: 20, flexWrap: "wrap", margin: "15px 0" }}>
      <div><div style={{ fontSize: "1.6875rem", fontWeight: 800 }}>{result.suitability_score == null ? "—" : `${result.suitability_score}%`}</div><div style={{ color: "var(--cc-muted,#78716c)", fontSize: "0.75rem" }}>Suitability · {result.suitability_label}</div></div>
      {result.assessment === "job" && <div><div style={{ fontSize: "1.6875rem", fontWeight: 800 }}>{result.matched_skills.length}/{result.matched_skills.length + result.missing_skills.length}</div><div style={{ color: "var(--cc-muted,#78716c)", fontSize: "0.75rem" }}>Required skills matched</div></div>}
    </div>
    {result.formal_checks.length > 0 && <div style={{ display: "grid", gap: 8 }}><strong style={{ fontSize: "0.8125rem" }}>Formal requirement checks</strong>{result.formal_checks.map((check) => <div key={check.criterion} style={{ display: "grid", gridTemplateColumns: "minmax(120px, .8fr) minmax(0, 2fr)", gap: 10, padding: "9px 0", borderTop: "1px solid var(--cc-border,#e7e5e4)", fontSize: "0.75rem" }}><strong>{check.criterion}<span style={{ display: "block", color: check.status === "met" ? "#327a72" : check.status === "not_met" ? "#b45345" : "#a97732", fontSize: "0.625rem", marginTop: 3 }}>{check.status.replaceAll("_", " ")}</span></strong><span style={{ color: "var(--cc-muted,#78716c)", lineHeight: 1.5 }}>{check.detail}</span></div>)}</div>}
    {result.assessment === "job" && <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 14 }}><div><strong style={{ fontSize: "0.75rem" }}>Matched skills</strong><p style={{ fontSize: "0.75rem", color: "#327a72", lineHeight: 1.7 }}>{result.matched_skills.join(", ") || "None supplied"}</p></div><div><strong style={{ fontSize: "0.75rem" }}>Skills to develop</strong><p style={{ fontSize: "0.75rem", color: "#a97732", lineHeight: 1.7 }}>{result.missing_skills.join(", ") || "No missing required skills"}</p></div></div>}
    <ul style={{ margin: "14px 0 0", paddingLeft: 18, color: "var(--cc-muted,#78716c)", fontSize: "0.75rem", lineHeight: 1.7 }}>{result.explanation.map((item, index) => <li key={index}>{item}</li>)}</ul>
    <p style={{ borderTop: "1px solid var(--cc-border,#e7e5e4)", marginTop: 14, paddingTop: 12, fontSize: "0.6875rem", color: "var(--cc-muted,#78716c)", lineHeight: 1.6 }}>{result.disclaimer}</p>
  </section>;
}

export default function EligibilityWorkspace({ assessmentSnapshot }) {
  const [mode, setMode] = useState("course");
  const [course, setCourse] = useState({ course_name: "", minimum_academic_percentage: "", accepted_qualifications: "", entrance_exam: "", minimum_entrance_score: "", required_subjects: "" });
  const [job, setJob] = useState({ job_title: "", required_skills: "", preferred_skills: "", required_qualification: "", minimum_experience_years: "" });
  const [evidence, setEvidence] = useState({ qualification: "", academic_percentage: "", entrance_exam: "", entrance_score: "", subjects: "", skills: "", experience_years: "" });
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [saved, setSaved] = useState(false);

  const snapshot = useMemo(() => ({
    career_scores: assessmentSnapshot?.career_scores || {}, course_scores: assessmentSnapshot?.course_scores || {},
    advanced_career_traits: assessmentSnapshot?.advanced_career_traits || {}, advanced_course_traits: assessmentSnapshot?.advanced_course_traits || {},
    career_results: assessmentSnapshot?.career_results || [], course_results: assessmentSnapshot?.course_results || [],
    academic_grades: assessmentSnapshot?.academic_grades || {}, hobbies: assessmentSnapshot?.hobbies || [], subjects: assessmentSnapshot?.subjects || [],
  }), [assessmentSnapshot]);
  const hasScores = Object.keys(snapshot.career_scores).length + Object.keys(snapshot.course_scores).length > 0;
  const update = (setter, key, value) => setter((current) => ({ ...current, [key]: value }));
  const evidencePayload = {
    qualification: evidence.qualification.trim() || null,
    academic_percentage: evidence.academic_percentage === "" ? null : Number(evidence.academic_percentage),
    entrance_exam: evidence.entrance_exam.trim() || null,
    entrance_score: evidence.entrance_score === "" ? null : Number(evidence.entrance_score),
    subjects: split(evidence.subjects), skills: split(evidence.skills),
    experience_years: evidence.experience_years === "" ? null : Number(evidence.experience_years),
  };

  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setNotice(""); setResult(null);
    try {
      await saveAssessmentSnapshot(snapshot); setSaved(true);
      const payload = mode === "course" ? {
        course_name: course.course_name,
        minimum_academic_percentage: course.minimum_academic_percentage === "" ? null : Number(course.minimum_academic_percentage),
        accepted_qualifications: split(course.accepted_qualifications),
        entrance_exam: course.entrance_exam.trim() || null,
        minimum_entrance_score: course.minimum_entrance_score === "" ? null : Number(course.minimum_entrance_score),
        required_subjects: split(course.required_subjects), evidence: evidencePayload,
      } : {
        job_title: job.job_title, required_skills: split(job.required_skills), preferred_skills: split(job.preferred_skills),
        required_qualification: job.required_qualification.trim() || null,
        minimum_experience_years: job.minimum_experience_years === "" ? null : Number(job.minimum_experience_years), evidence: evidencePayload,
      };
      const response = mode === "course" ? await evaluateCourseEligibility(payload) : await evaluateJobEligibility(payload);
      setResult(response); setNotice("Assessment results saved and evaluated.");
    } catch (error) { setNotice(error.message || "Could not evaluate eligibility."); }
    finally { setBusy(false); }
  };

  const field = (label, value, onChange, placeholder, type = "text", required = false) => <label style={{ display: "grid", gap: 6, fontSize: "0.75rem", fontWeight: 650 }}>{label}<input required={required} type={type} value={value} onChange={onChange} placeholder={placeholder} min={type === "number" ? 0 : undefined} max={type === "number" && label.toLowerCase().includes("percentage") ? 100 : undefined} step={type === "number" ? "any" : undefined} style={{ width: "100%", minWidth: 0, padding: "11px 12px", border: "1px solid var(--cc-border,#e7e5e4)", borderRadius: 10, background: "var(--cc-card,#fff)", color: "inherit", font: "inherit", fontWeight: 400 }} /></label>;

  return <main style={{ maxWidth: 1120, margin: "0 auto", padding: "8px 0 32px", color: "var(--cc-text,#292524)" }}>
    <header style={{ marginBottom: 20 }}><div style={{ color: "var(--cc-muted,#78716c)", fontSize: "0.6875rem", fontWeight: 750, letterSpacing: ".12em" }}>ASSESSMENT-BASED DECISION SUPPORT</div><h1 style={{ fontSize: "clamp(1.5625rem, calc(4vw * var(--cc-text-scale, 1)), 2.125rem)", letterSpacing: "-.04em", margin: "6px 0" }}>Eligibility & fit</h1><p style={{ color: "var(--cc-muted,#78716c)", lineHeight: 1.6, maxWidth: 760, fontSize: "0.875rem" }}>Compare your saved CareerCompass assessment results and the evidence you provide against course admission criteria or job requirements.</p></header>
    <section style={{ ...card, padding: 16, marginBottom: 14 }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}><div><strong style={{ fontSize: "0.875rem" }}>Your assessment snapshot</strong><p style={{ color: "var(--cc-muted,#78716c)", fontSize: "0.75rem", marginTop: 4 }}>{hasScores ? `${Object.keys(snapshot.career_scores).length} career score fields · ${Object.keys(snapshot.course_scores).length} course score fields` : "No assessment scores found in the current session."}</p></div><span style={{ color: hasScores ? "#327a72" : "#a97732", fontSize: "0.75rem", fontWeight: 700 }}>{hasScores ? "Ready to save" : "Assessment recommended"}</span></div>{!hasScores && <p style={{ color: "var(--cc-muted,#78716c)", fontSize: "0.75rem", marginTop: 8 }}>You can still run formal checks, but suitability scoring will be unavailable until you complete a career or course assessment.</p>}</section>
    <div style={{ display: "flex", gap: 8, marginBottom: 14 }}><button type="button" onClick={() => { setMode("course"); setResult(null); }} style={{ border: "1px solid var(--cc-border,#e7e5e4)", borderRadius: 30, padding: "9px 15px", background: mode === "course" ? "#315f56" : "var(--cc-card,#fff)", color: mode === "course" ? "#fff" : "inherit", fontWeight: 700 }}>Course eligibility</button><button type="button" onClick={() => { setMode("job"); setResult(null); }} style={{ border: "1px solid var(--cc-border,#e7e5e4)", borderRadius: 30, padding: "9px 15px", background: mode === "job" ? "#315f56" : "var(--cc-card,#fff)", color: mode === "job" ? "#fff" : "inherit", fontWeight: 700 }}>Job compatibility</button></div>
    <form onSubmit={submit} style={{ ...card, padding: 18 }}><h2 style={{ fontSize: "1.0625rem", marginBottom: 5 }}>{mode === "course" ? "Course admission criteria" : "Job requirements"}</h2><p style={{ color: "var(--cc-muted,#78716c)", fontSize: "0.75rem", marginBottom: 16, lineHeight: 1.5 }}>Enter criteria from the institution's official admission notice or the employer's published job description. The app does not invent requirements.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
        {mode === "course" ? <>
          {field("Course / programme name", course.course_name, e => update(setCourse,"course_name",e.target.value), "e.g. MSc Data Science", "text", true)}
          {field("Minimum academic percentage", course.minimum_academic_percentage, e => update(setCourse,"minimum_academic_percentage",e.target.value), "e.g. 60", "number")}
          {field("Accepted qualifications (comma-separated)", course.accepted_qualifications, e => update(setCourse,"accepted_qualifications",e.target.value), "BSc, BTech, BCA")}
          {field("Required entrance exam", course.entrance_exam, e => update(setCourse,"entrance_exam",e.target.value), "e.g. CUET-PG")}
          {field("Minimum entrance score", course.minimum_entrance_score, e => update(setCourse,"minimum_entrance_score",e.target.value), "e.g. 70", "number")}
          {field("Required subjects (comma-separated)", course.required_subjects, e => update(setCourse,"required_subjects",e.target.value), "Mathematics, Statistics")}
        </> : <>
          {field("Job title", job.job_title, e => update(setJob,"job_title",e.target.value), "e.g. Python Developer", "text", true)}
          {field("Required skills (comma-separated)", job.required_skills, e => update(setJob,"required_skills",e.target.value), "Python, SQL, FastAPI")}
          {field("Preferred skills (comma-separated)", job.preferred_skills, e => update(setJob,"preferred_skills",e.target.value), "Docker, AWS")}
          {field("Required qualification", job.required_qualification, e => update(setJob,"required_qualification",e.target.value), "e.g. BTech / BCA")}
          {field("Minimum experience (years)", job.minimum_experience_years, e => update(setJob,"minimum_experience_years",e.target.value), "e.g. 1", "number")}
        </>}
      </div>
      <div style={{ height: 1, background: "var(--cc-border,#e7e5e4)", margin: "20px 0" }}/><h3 style={{ fontSize: "0.875rem", marginBottom: 5 }}>Your evidence</h3><p style={{ color: "var(--cc-muted,#78716c)", fontSize: "0.75rem", marginBottom: 13 }}>Provide the details needed to check the requirements. Missing information is shown as “not provided”, not automatically failed.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
        {field("Your qualification", evidence.qualification, e => update(setEvidence,"qualification",e.target.value), "e.g. BTech in ECE")}
        {field("Your academic percentage", evidence.academic_percentage, e => update(setEvidence,"academic_percentage",e.target.value), "e.g. 72", "number")}
        {field("Your entrance exam", evidence.entrance_exam, e => update(setEvidence,"entrance_exam",e.target.value), "Exam name")}
        {field("Your entrance score", evidence.entrance_score, e => update(setEvidence,"entrance_score",e.target.value), "Score out of 100", "number")}
        {field("Your subjects (comma-separated)", evidence.subjects, e => update(setEvidence,"subjects",e.target.value), "Mathematics, Physics")}
        {field("Your skills (comma-separated)", evidence.skills, e => update(setEvidence,"skills",e.target.value), "Python, SQL, Power BI")}
        {field("Your experience (years)", evidence.experience_years, e => update(setEvidence,"experience_years",e.target.value), "e.g. 0.5", "number")}
      </div>
      {notice && <div role="status" style={{ marginTop: 14, padding: 11, borderRadius: 10, background: "var(--cc-soft,#f5f5f4)", fontSize: "0.75rem" }}>{notice}</div>}
      <button type="submit" disabled={busy} style={{ marginTop: 17, border: 0, borderRadius: 11, padding: "12px 18px", background: "#315f56", color: "white", fontWeight: 750, cursor: busy ? "wait" : "pointer", opacity: busy ? .7 : 1 }}>{busy ? "Checking criteria…" : "Save assessment & check eligibility ↗"}</button>
    </form>
    <ResultPanel result={result}/>
    <p style={{ color: "var(--cc-muted,#78716c)", fontSize: "0.6875rem", marginTop: 14, lineHeight: 1.6 }}>Assessment scores are user-provided application outputs. They support suitability guidance only; they do not establish academic eligibility, guarantee admission, or predict hiring outcomes.</p>
  </main>;
}
