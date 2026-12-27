import { useEffect, useRef, useState } from "react";
import { useAuth } from "../contexts/AuthContext.jsx";
import { apiRequest } from "../services/api.js";

const panel = { background: "var(--cc-card, #fff)", border: "1px solid var(--cc-border, #e7e5e4)", borderRadius: 18 };

export default function AICareerMentor() {
  const { account } = useAuth();
  const canUpload = account?.profile?.role === "student";
  const [documents, setDocuments] = useState([]);
  const [selected, setSelected] = useState([]);
  const [messages, setMessages] = useState([{ role: "assistant", text: "Hi! I’m your CareerCompass mentor. Ask me about career choices, study plans, interviews, or documents you upload. I’ll distinguish document-backed answers from general guidance." }]);
  const [question, setQuestion] = useState("");
  const [assessmentContext, setAssessmentContext] = useState("");
  const [consent, setConsent] = useState(false);
  const [uploadConsent, setUploadConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [chatNotice, setChatNotice] = useState("");
  const [documentNotice, setDocumentNotice] = useState("");
  const bottomRef = useRef(null);
  const documentInput = useRef(null);

  const loadDocuments = async () => {
    try { setDocuments(await apiRequest("/api/v1/knowledge/documents")); }
    catch (error) { setDocumentNotice(error.message || "Could not load your documents."); }
  };
  useEffect(() => { if (canUpload) loadDocuments(); }, [canUpload]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, busy]);

  const uploadDocument = async (file) => {
    if (!file || !canUpload || !uploadConsent || uploading) return;
    const form = new FormData();
    form.append("file", file);
    form.append("consent_to_ai_processing", "true");
    setUploading(true); setDocumentNotice("");
    try {
      const result = await apiRequest("/api/v1/knowledge/documents", { method: "POST", body: form });
      setDocumentNotice(`${result.filename} added (${result.chunk_count} searchable sections).`);
      await loadDocuments();
    } catch (error) { setDocumentNotice(error.message); }
    finally { setUploading(false); }
  };

  const removeDocument = async (id) => {
    try {
      await apiRequest(`/api/v1/knowledge/documents/${id}`, { method: "DELETE" });
      setDocuments((items) => items.filter((item) => item.id !== id));
      setSelected((items) => items.filter((value) => value !== id));
      setDocumentNotice("Document deleted from your private knowledge base.");
    } catch (error) { setDocumentNotice(error.message); }
  };

  const send = async () => {
    const message = question.trim();
    if (!message || busy) return;
    if (!consent) { setChatNotice("Please confirm consent before sending your question to Gemini."); return; }
    setMessages((items) => [...items, { role: "user", text: message }]);
    setQuestion(""); setBusy(true); setChatNotice("");
    try {
      const result = await apiRequest("/api/v1/knowledge/chat", {
        method: "POST",
        body: JSON.stringify({ message, document_ids: selected, assessment_context: assessmentContext.trim() || null, consent_to_ai_processing: true }),
      });
      setMessages((items) => [...items, { role: "assistant", text: result.answer, sources: result.sources || [] }]);
    } catch (error) {
      setMessages((items) => [...items, { role: "assistant", text: `I couldn't complete that request: ${error.message}` }]);
    } finally { setBusy(false); }
  };

  const styles = `
    .cc-mentor { color: var(--cc-text, #292524); }
    .cc-mentor button,.cc-mentor input,.cc-mentor textarea { font: inherit; }
    .cc-mentor button { cursor: pointer; }
    .cc-mentor .cc-muted { color: var(--cc-muted, #78716c); }
    .cc-mentor .cc-message { max-width: 88%; padding: 13px 15px; border-radius: 16px; white-space: pre-wrap; line-height: 1.6; font-size: 0.875rem; }
    .cc-mentor .cc-assistant { align-self: flex-start; background: var(--cc-soft, #f5f5f4); border: 1px solid var(--cc-border, #e7e5e4); }
    .cc-mentor .cc-user { align-self: flex-end; color: white; background: #315f56; }
    .cc-mentor .cc-input { width: 100%; border: 1px solid var(--cc-border, #e7e5e4); background: var(--cc-card, white); color: inherit; border-radius: 12px; padding: 11px 12px; box-sizing: border-box; outline-offset: 2px; }
    .cc-mentor .cc-primary { background: #315f56; color: white; border: 0; border-radius: 11px; padding: 11px 17px; font-weight: 650; }
    .cc-mentor .cc-secondary { background: transparent; color: inherit; border: 1px solid var(--cc-border, #e7e5e4); border-radius: 10px; padding: 7px 10px; }
    .cc-mentor .cc-secondary:disabled { cursor: default; opacity: .55; }
    @media(max-width:760px){.cc-mentor-grid{grid-template-columns:1fr!important}.cc-mentor .cc-message{max-width:96%}}
  `;

  return <section className="cc-mentor" style={{ maxWidth: 1180, margin: "0 auto", padding: "8px 0 28px" }}>
    <style>{styles}</style>
    <header style={{ marginBottom: 22 }}>
      <div className="cc-muted" style={{ fontSize: "0.6875rem", fontWeight: 750, letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 8 }}>Your personal career companion</div>
      <h1 style={{ fontSize: "clamp(1.5625rem, calc(4vw * var(--cc-text-scale, 1)), 2.125rem)", letterSpacing: "-.04em", margin: "0 0 8px", fontWeight: 750 }}>Career Mentor</h1>
      <p className="cc-muted" style={{ margin: 0, maxWidth: 680, lineHeight: 1.65 }}>Ask questions, add your own study or career documents, and get answers grounded in the material you choose.</p>
    </header>
    {chatNotice && <div role="status" style={{ ...panel, padding: "10px 13px", marginBottom: 14, fontSize: "0.8125rem" }}>{chatNotice}</div>}
    <div className="cc-mentor-grid" style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 300px", gap: 16, alignItems: "start" }}>
      <div style={{ ...panel, overflow: "hidden" }}>
        <div style={{ padding: "13px 16px", borderBottom: "1px solid var(--cc-border, #e7e5e4)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div><strong style={{ fontSize: "0.875rem" }}>Career conversation</strong><div className="cc-muted" style={{ fontSize: "0.6875rem", marginTop: 3 }}>Gemini-powered · private to your account</div></div>
          <span style={{ width: 8, height: 8, borderRadius: 20, background: "#4c9b77" }} />
        </div>
        <div aria-live="polite" style={{ minHeight: 340, maxHeight: 520, overflowY: "auto", display: "flex", flexDirection: "column", gap: 12, padding: 16 }}>
          {messages.map((message, index) => <div key={index} className={`cc-message ${message.role === "user" ? "cc-user" : "cc-assistant"}`}>
            {message.text}
            {message.sources?.length > 0 && <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid var(--cc-border, #d6d3d1)", fontSize: "0.75rem" }}><strong>Retrieved sources</strong>{message.sources.map((source, i) => <div key={`${source.document_id}-${source.chunk_number}-${i}`} style={{ marginTop: 7 }}><div style={{ fontWeight: 650 }}>{source.filename} · section {source.chunk_number}</div><div className="cc-muted">{source.excerpt}</div></div>)}</div>}
          </div>)}
          {busy && <div className="cc-message cc-assistant">Thinking through your question…</div>}
          <div ref={bottomRef}/>
        </div>
        <div style={{ padding: 14, borderTop: "1px solid var(--cc-border, #e7e5e4)" }}>
          <textarea className="cc-input" rows={3} value={question} onChange={(event) => setQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(); } }} placeholder="Ask about career options, skills, courses or your uploaded documents…" />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
            <label className="cc-muted" style={{ display: "flex", gap: 7, alignItems: "center", fontSize: "0.75rem" }}><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)}/> I consent to sending my question and selected excerpts to Gemini.</label>
            <button className="cc-primary" onClick={send} disabled={busy || !question.trim()}>{busy ? "Sending…" : "Send question ↗"}</button>
          </div>
        </div>
      </div>
      <aside style={{ display: "grid", gap: 14 }}>
        <div style={{ ...panel, padding: 16 }}>
          <strong style={{ fontSize: "0.875rem" }}>Your knowledge library</strong>
          <p className="cc-muted" style={{ fontSize: "0.75rem", lineHeight: 1.55, margin: "6px 0 12px" }}>Upload a text-based PDF or DOCX up to 5 MB. Documents are private to your account.</p>
          {canUpload ? <>
            <label className="cc-muted" style={{ display: "flex", alignItems: "flex-start", gap: 7, fontSize: "0.75rem", marginBottom: 10 }}>
              <input type="checkbox" checked={uploadConsent} onChange={(event) => setUploadConsent(event.target.checked)} />
              I consent to AI processing of the documents I upload to my private library.
            </label>
            <button type="button" className="cc-secondary" disabled={!uploadConsent || uploading}
              onClick={() => documentInput.current?.click()} style={{ width: "100%", padding: 11, fontSize: "0.8125rem" }}>
              {uploading ? "Processing document…" : "+ Add PDF or DOCX"}
            </button>
            <input ref={documentInput} type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              disabled={!uploadConsent || uploading} hidden onChange={(event) => { uploadDocument(event.target.files?.[0]); event.target.value = ""; }} />
          </> : <p className="cc-muted" style={{ fontSize: "0.75rem" }}>Sign in with a student account to add documents.</p>}
          {documentNotice && <p role="status" style={{ fontSize: "0.75rem", marginTop: 10 }}>{documentNotice}</p>}
          <div style={{ marginTop: 14, display: "grid", gap: 8 }}>
            {documents.length === 0 && <div className="cc-muted" style={{ fontSize: "0.75rem" }}>No documents uploaded yet.</div>}
            {documents.map((doc) => <div key={doc.id} style={{ border: "1px solid var(--cc-border, #e7e5e4)", borderRadius: 11, padding: 10 }}>
              <label style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: "0.75rem", lineHeight: 1.4 }}><input type="checkbox" checked={selected.includes(doc.id)} onChange={(event) => setSelected((items) => event.target.checked ? [...items, doc.id] : items.filter((id) => id !== doc.id))}/><span style={{ flex: 1, overflowWrap: "anywhere" }}><strong>{doc.filename}</strong><span className="cc-muted" style={{ display: "block", marginTop: 3 }}>{doc.chunk_count ?? 0} searchable sections</span></span></label>
              <button className="cc-secondary" onClick={() => removeDocument(doc.id)} style={{ marginTop: 8, fontSize: "0.6875rem", padding: "4px 8px" }}>Delete document</button>
            </div>)}
          </div>
          <div className="cc-muted" style={{ fontSize: "0.6875rem", marginTop: 10 }}>Select documents to ground a conversation. If none are selected, the mentor gives general guidance.</div>
        </div>
        <details style={{ ...panel, padding: 14 }}>
          <summary style={{ cursor: "pointer", fontWeight: 650, fontSize: "0.8125rem" }}>Add assessment context (optional)</summary>
          <p className="cc-muted" style={{ fontSize: "0.6875rem", lineHeight: 1.5 }}>Paste your assessment summary if you want it considered. This is user-supplied context, not independently verified or automatically loaded from your assessment history.</p>
          <textarea className="cc-input" rows={5} value={assessmentContext} onChange={(event) => setAssessmentContext(event.target.value)} placeholder="Example: Analytical 82/100, Numerical 75/100…" />
        </details>
        <div className="cc-muted" style={{ fontSize: "0.6875rem", lineHeight: 1.55, padding: "0 3px" }}>AI responses can be inaccurate. Verify admission criteria, exam dates and job requirements with official sources. Do not upload highly sensitive personal documents.</div>
      </aside>
    </div>
  </section>;
}
