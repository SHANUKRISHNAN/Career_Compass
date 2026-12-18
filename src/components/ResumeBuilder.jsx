import { useRef, useState } from "react";
import { generateResumePDF } from "../services/api.js";
import "./ResumeBuilder.css";

const STORAGE_KEY = "careercompass.resumeDrafts";
const DEFAULT_TITLE = "My Resume";

const PERSONAL_FIELDS = [
  { name: "full_name", label: "Full name", autoComplete: "name", maxLength: 160, required: true },
  { name: "title", label: "Resume title", maxLength: 120, placeholder: "Data Analyst Resume" },
  { name: "email", label: "Email", type: "email", autoComplete: "email", maxLength: 254 },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", maxLength: 60 },
  { name: "location", label: "Location", maxLength: 160, placeholder: "Kozhikode, Kerala" },
  { name: "linkedin", label: "LinkedIn URL", type: "url", maxLength: 2048 },
  { name: "github", label: "GitHub URL", type: "url", maxLength: 2048 },
  { name: "portfolio", label: "Portfolio URL", type: "url", maxLength: 2048 },
];

const SECTIONS = {
  education: {
    title: "Education", entry: "education",
    fields: [["qualification", "Qualification"], ["institution", "Institution"], ["field", "Field or specialization"], ["dates", "Dates"], ["grade", "Grade or CGPA"]],
  },
  projects: {
    title: "Projects", entry: "project",
    fields: [["name", "Project name"], ["dates", "Dates"], ["technologies", "Technologies"], ["description", "Description"], ["bullets", "Bullet points (one per line)"]],
  },
  experience: {
    title: "Experience and internships", entry: "experience",
    fields: [["role", "Role or position"], ["organization", "Organization"], ["dates", "Dates"], ["location", "Location"], ["description", "Description"], ["bullets", "Bullet points (one per line)"]],
  },
  certifications: {
    title: "Certifications", entry: "certification",
    fields: [["name", "Certification name"], ["issuer", "Issuing organization"], ["date", "Date"]],
  },
};

const SECTION_NAMES = Object.keys(SECTIONS);

function readDrafts() {
  const drafts = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  return Array.isArray(drafts) ? drafts : [];
}

function createEditor(draft = {}) {
  return {
    ...draft,
    title: draft.title ?? DEFAULT_TITLE,
    skills: (draft.skills ?? []).join(", "),
    ...Object.fromEntries(SECTION_NAMES.map((section) => [
      section,
      (draft[section] ?? []).map((entry, id) => ({
        ...entry, id, bullets: entry.bullets?.join("\n"),
      })),
    ])),
  };
}

function splitList(value = "", separator) {
  return value.split(separator).map((item) => item.trim()).filter(Boolean);
}

function getPayload(editor) {
  const resume = Object.fromEntries(PERSONAL_FIELDS.map(({ name }) => [name, (editor[name] ?? "").trim()]));
  resume.title ||= DEFAULT_TITLE;
  resume.summary = (editor.summary ?? "").trim();
  resume.skills = splitList(editor.skills, ",");
  for (const section of SECTION_NAMES) {
    resume[section] = editor[section].map((entry) => Object.fromEntries(
      SECTIONS[section].fields.map(([name]) => [
        name,
        name === "bullets" ? splitList(entry[name], "\n") : (entry[name] ?? "").trim(),
      ]),
    )).filter((entry) => Object.values(entry).some((value) => value.length));
  }
  return resume;
}

function downloadPDF(blob, fullName) {
  const url = URL.createObjectURL(blob);
  const file = document.createElement("a");
  file.href = url;
  file.download = `${fullName.replace(/[^\p{L}\p{N}_-]/gu, "_")}_resume.pdf`;
  file.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ResumeField({ label, rows, ...inputProps }) {
  return (
    <label className={rows ? "resume-builder-wide" : undefined}>
      <span>{label}</span>
      {rows ? <textarea rows={rows} {...inputProps} /> : <input {...inputProps} />}
    </label>
  );
}

function ResumeEntries({ section, entries, onAdd, onRemove, onChange }) {
  const { title, entry, fields } = SECTIONS[section];
  return (
    <section className="resume-builder-section" aria-labelledby={`resume-${section}`}>
      <div className="resume-builder-row">
        <h3 id={`resume-${section}`}>{title}</h3>
        <button type="button" onClick={onAdd}>+ Add {entry}</button>
      </div>
      {entries.map((item, index) => (
        <div className="resume-builder-entry resume-builder-fields" key={item.id} role="group" aria-label={`${entry} ${index + 1}`}>
          {fields.map(([name, label]) => (
            <ResumeField
              key={name}
              label={label}
              rows={["description", "bullets"].includes(name) ? 2 : undefined}
              value={item[name] ?? ""}
              onChange={(event) => onChange(item.id, name, event.target.value)}
            />
          ))}
          <div className="resume-builder-wide">
            <button type="button" aria-label={`Remove ${entry} ${index + 1}`} onClick={() => onRemove(item.id)}>Remove</button>
          </div>
        </div>
      ))}
    </section>
  );
}

export default function ResumeBuilder() {
  const [drafts, setDrafts] = useState(() => {
    try {
      return readDrafts();
    } catch {
      return [];
    }
  });
  const [editor, setEditor] = useState(createEditor);
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const nextEntryId = useRef(0);
  const fullNameInput = useRef(null);

  function openDraft(draft) {
    nextEntryId.current = Math.max(0, ...SECTION_NAMES.map((section) => draft?.[section]?.length ?? 0));
    setEditor(createEditor(draft));
    setStatus({ message: draft ? "Draft loaded." : "New draft started." });
  }

  function updateField(name, value) {
    setEditor((current) => ({ ...current, [name]: value }));
  }

  function addEntry(section) {
    const id = nextEntryId.current++;
    setEditor((current) => ({ ...current, [section]: [...current[section], { id }] }));
  }

  function updateEntry(section, id, name, value) {
    setEditor((current) => ({
      ...current,
      [section]: current[section].map((entry) => entry.id === id ? { ...entry, [name]: value } : entry),
    }));
  }

  function removeEntry(section, id) {
    setEditor((current) => ({ ...current, [section]: current[section].filter((entry) => entry.id !== id) }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    const wantsPDF = event.nativeEvent.submitter?.value === "pdf";
    const payload = getPayload(editor);
    if (!payload.full_name) {
      setStatus({ message: "Enter your full name to save or generate your resume.", error: true });
      fullNameInput.current?.focus();
      return;
    }

    let saved = false;
    try {
      const id = editor.id ?? crypto.getRandomValues(new Uint32Array(4)).join("-");
      const nextDrafts = [{ ...payload, id }, ...readDrafts().filter((draft) => draft.id !== id)];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDrafts));
      setDrafts(nextDrafts);
      setEditor((current) => ({ ...current, id }));
      saved = true;
    } catch {
      setStatus({ message: "Draft could not be saved in this browser.", error: true });
    }

    if (!wantsPDF) {
      if (saved) setStatus({ message: "Draft saved." });
      return;
    }

    setBusy(true);
    setStatus({ message: "Generating PDF…" });
    try {
      downloadPDF(await generateResumePDF(payload), payload.full_name);
      setStatus(saved
        ? { message: "PDF generated. Check your downloads." }
        : { message: "PDF generated. Draft could not be saved in this browser.", error: true });
    } catch (error) {
      setStatus({ message: error.message || "PDF generation failed. Please try again.", error: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="resume-builder">
      <aside className="resume-builder-drafts" aria-labelledby="resume-drafts">
        <div className="resume-builder-row">
          <h2 id="resume-drafts">My resumes</h2>
          <button type="button" disabled={busy} onClick={() => openDraft()}>+ New</button>
        </div>
        <p>Drafts are saved in this browser.</p>
        {drafts.length ? (
          <ul>
            {drafts.map((draft) => (
              <li key={draft.id}>
                <button type="button" disabled={busy} aria-pressed={editor.id === draft.id} onClick={() => openDraft(draft)}>
                  <strong>{draft.title}</strong>
                  <span>{draft.full_name}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : <p>No saved drafts yet.</p>}
      </aside>

      <form className="resume-builder-editor" onSubmit={handleSubmit} aria-labelledby="resume-editor-title">
        <fieldset disabled={busy}>
          <div className="resume-builder-row resume-builder-actions">
            <h2 id="resume-editor-title">{editor.id ? (editor.title || DEFAULT_TITLE) : "New resume"}</h2>
            <div>
              <button type="submit" value="save">Save draft</button>
              <button type="submit" value="pdf" className="resume-builder-primary">Generate PDF</button>
            </div>
          </div>
          {status && <p className="resume-builder-status" role={status.error ? "alert" : "status"}>{status.message}</p>}

          <section className="resume-builder-section" aria-labelledby="resume-personal">
            <h3 id="resume-personal">Personal details</h3>
            <div className="resume-builder-fields">
              {PERSONAL_FIELDS.map((field) => (
                <ResumeField
                  key={field.name}
                  {...field}
                  ref={field.name === "full_name" ? fullNameInput : undefined}
                  value={editor[field.name] ?? ""}
                  onChange={(event) => updateField(field.name, event.target.value)}
                />
              ))}
            </div>
          </section>

          <section className="resume-builder-section" aria-labelledby="resume-summary">
            <h3 id="resume-summary">Professional summary</h3>
            <ResumeField
              label="Summary" rows={4} maxLength={4000}
              placeholder="A short introduction to your background and goals."
              value={editor.summary ?? ""} onChange={(event) => updateField("summary", event.target.value)}
            />
          </section>

          <section className="resume-builder-section" aria-labelledby="resume-skills">
            <h3 id="resume-skills">Skills</h3>
            <ResumeField
              label="Skills (separated by commas)" placeholder="Python, SQL, Excel, Power BI"
              value={editor.skills} onChange={(event) => updateField("skills", event.target.value)}
            />
          </section>

          {SECTION_NAMES.map((section) => (
            <ResumeEntries
              key={section} section={section} entries={editor[section]}
              onAdd={() => addEntry(section)}
              onRemove={(id) => removeEntry(section, id)}
              onChange={(id, name, value) => updateEntry(section, id, name, value)}
            />
          ))}
        </fieldset>
      </form>
    </div>
  );
}
