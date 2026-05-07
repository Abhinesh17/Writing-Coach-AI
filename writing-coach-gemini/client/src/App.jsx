import { useState, useRef } from "react";

// ─── API Endpoint ──────────────────────────────────────────────────────────────
const API_URL = "http://localhost:3000/api/ai-writing-coach";

async function callAPI(type, text, option, audience = "general", image = null) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, text, option, audience, image }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `API error: HTTP ${res.status}`);
  }
  const data = await res.json();
  return data.result;
}

// ─── Coach Tab ────────────────────────────────────────────────────────────────
function CoachTab() {
  const [text, setText] = useState("");
  const [focus, setFocus] = useState("overall");
  const [audience, setAudience] = useState("general");
  const [result, setResult] = useState(null);
  const [state, setState] = useState("idle");

  const run = async () => {
    if (!text.trim()) return;
    setState("loading"); setResult(null);
    try {
      const out = await callAPI("coach", text, focus, audience);
      setResult(out); setState("done");
    } catch (e) { setResult(e.message); setState("error"); }
  };

  return (
    <div className="panel">
      <div>
        <label className="field-label">Your writing</label>
        <textarea rows={8} value={text} onChange={e => setText(e.target.value)}
          placeholder="Paste or type your writing here…" />
        <div className="row" style={{ marginTop: 8 }}>
          <span className="char-count">{text.length.toLocaleString()} chars</span>
          {text.length > 0 && <span className="char-count">~{Math.ceil(text.split(/\s+/).filter(Boolean).length)} words</span>}
        </div>
      </div>
      <div className="row">
        <label className="field-label" style={{ margin: 0 }}>Focus on</label>
        <select value={focus} onChange={e => setFocus(e.target.value)}>
          <option value="overall">Overall quality</option>
          <option value="clarity">Clarity & conciseness</option>
          <option value="tone">Tone & voice</option>
          <option value="structure">Structure & flow</option>
          <option value="grammar">Grammar & style</option>
          <option value="persuasion">Persuasion & impact</option>
        </select>
        <select value={audience} onChange={e => setAudience(e.target.value)}>
          <option value="general">General audience</option>
          <option value="professional">Professional</option>
          <option value="academic">Academic</option>
          <option value="casual">Casual / conversational</option>
          <option value="technical">Technical</option>
        </select>
        <button className="btn btn-primary" onClick={run}
          disabled={state === "loading" || !text.trim()}>
          {state === "loading" ? "Analyzing…" : "Get feedback ↗"}
        </button>
      </div>
      {state !== "idle" && (
        <div>
          <div className="row-between" style={{ marginBottom: 8 }}>
            <label className="field-label" style={{ margin: 0 }}>Feedback</label>
            {state === "done" && <CopyBtn text={result} />}
          </div>
          <div className={`result-box ${state === "loading" ? "loading" : state === "error" ? "empty" : ""}`}>
            {state === "loading" ? "Gemini is analyzing your writing…" : result}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Rewrite Tab ──────────────────────────────────────────────────────────────
function RewriteTab() {
  const [text, setText] = useState("");
  const [style, setStyle] = useState("concise");
  const [result, setResult] = useState(null);
  const [state, setState] = useState("idle");

  const run = async () => {
    if (!text.trim()) return;
    setState("loading"); setResult(null);
    try {
      const out = await callAPI("rewrite", text, style);
      setResult(out); setState("done");
    } catch (e) { setResult(e.message); setState("error"); }
  };

  return (
    <div className="panel">
      <div className="split">
        <div className="split-col">
          <span className="split-label">Original</span>
          <textarea rows={10} value={text} onChange={e => setText(e.target.value)}
            placeholder="Paste the text you want rewritten…" style={{ flex: 1 }} />
          <span className="char-count">{text.length.toLocaleString()} chars</span>
        </div>
        <div className="split-divider" />
        <div className="split-col">
          <div className="row-between">
            <span className="split-label">Rewritten</span>
            {state === "done" && <CopyBtn text={result} />}
          </div>
          <div className={`result-box ${state === "idle" ? "empty" : state === "loading" ? "loading" : ""}`} style={{ flex: 1 }}>
            {state === "idle" ? "Rewritten version will appear here…"
              : state === "loading" ? "Gemini is rewriting…" : result}
          </div>
        </div>
      </div>
      <div className="row">
        <label className="field-label" style={{ margin: 0 }}>Style</label>
        <select value={style} onChange={e => setStyle(e.target.value)}>
          <option value="concise">More concise</option>
          <option value="formal">More formal</option>
          <option value="casual">More casual</option>
          <option value="persuasive">More persuasive</option>
          <option value="simple">Simpler language</option>
          <option value="vivid">More vivid & engaging</option>
          <option value="email">Professional email</option>
          <option value="academic">Academic style</option>
        </select>
        <button className="btn btn-primary" onClick={run}
          disabled={state === "loading" || !text.trim()}>
          {state === "loading" ? "Rewriting…" : "Rewrite ↗"}
        </button>
        {state === "done" && (
          <button className="btn btn-sm" onClick={() => { setResult(null); setState("idle"); setText(""); }}>Clear</button>
        )}
      </div>
    </div>
  );
}

// ─── Prompts Tab ──────────────────────────────────────────────────────────────
function PromptsTab() {
  const [context, setContext] = useState("");
  const [type, setType] = useState("prompts");
  const [items, setItems] = useState([]);
  const [state, setState] = useState("idle");
  const [copied, setCopied] = useState(null);

  const run = async () => {
    if (!context.trim()) return;
    setState("loading"); setItems([]);
    try {
      const raw = await callAPI("prompts", context, type);
      const parsed = raw.split("\n")
        .map(l => l.replace(/^\d+[\.\\)]\s*/, "").trim())
        .filter(Boolean);
      setItems(parsed); setState("done");
    } catch (e) { setItems([e.message]); setState("error"); }
  };

  const copy = (text, i) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(i); setTimeout(() => setCopied(null), 1500);
    });
  };

  return (
    <div className="panel">
      <div>
        <label className="field-label">What are you writing?</label>
        <textarea rows={4} value={context} onChange={e => setContext(e.target.value)}
          placeholder="Describe your piece — e.g. 'A cold email to a potential investor about my fintech startup' or 'A LinkedIn post about a career milestone'" />
      </div>
      <div className="row">
        <label className="field-label" style={{ margin: 0 }}>Generate</label>
        <select value={type} onChange={e => setType(e.target.value)}>
          <option value="prompts">Writing angles / prompts</option>
          <option value="outline">Outline & structure</option>
          <option value="hooks">Opening hooks</option>
          <option value="ctas">Calls to action</option>
          <option value="subject">Subject lines / titles</option>
        </select>
        <button className="btn btn-primary" onClick={run}
          disabled={state === "loading" || !context.trim()}>
          {state === "loading" ? "Generating…" : "Generate ↗"}
        </button>
      </div>
      {state === "loading" && <div className="result-box loading">Gemini is generating suggestions…</div>}
      {state === "done" && items.length > 0 && (
        <div className="prompt-grid">
          {items.map((item, i) => (
            <div key={i} className="prompt-card" onClick={() => copy(item, i)}>
              <span className="num">{i + 1}</span>
              <span style={{ flex: 1, fontSize: 14 }}>{item}</span>
              <span style={{ fontSize: 11, color: copied === i ? "var(--success)" : "var(--text-muted)", flexShrink: 0, transition: "color 0.2s" }}>
                {copied === i ? "copied!" : "click to copy"}
              </span>
            </div>
          ))}
        </div>
      )}
      {state === "error" && <div className="result-box empty">{items[0]}</div>}
    </div>
  );
}

// ─── Copy Button ──────────────────────────────────────────────────────────────
function CopyBtn({ text }) {
  const [label, setLabel] = useState("Copy");
  const copy = () => {
    navigator.clipboard.writeText(text || "").then(() => {
      setLabel("Copied!"); setTimeout(() => setLabel("Copy"), 1800);
    });
  };
  return <button className="btn btn-sm" onClick={copy}>{label}</button>;
}

// ─── Describe Image Tab ───────────────────────────────────────────────────────
function DescribeImageTab() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [state, setState] = useState("idle");
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleFile = (file) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const handleInputChange = (e) => {
    const file = e.target.files[0];
    handleFile(file);
  };

  const run = async () => {
    if (!image) return;
    setState("loading"); setResult(null);
    try {
      const out = await callAPI("describe-image", "", "", "general", image);
      setResult(out); setState("done");
    } catch (e) { setResult(e.message); setState("error"); }
  };

  const clear = () => {
    setResult(null); setState("idle"); setImage(null); setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="panel">
      <div>
        <label className="field-label">Upload an image to describe</label>
        <div
          className={`drop-zone ${preview ? "has-image" : ""} ${dragOver ? "drag-over" : ""}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !preview && fileInputRef.current?.click()}
          style={dragOver ? { borderColor: "var(--accent)", background: "var(--accent-glow)" } : {}}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpg,image/jpeg,image/gif,image/webp"
            onChange={handleInputChange}
            style={{ display: "none" }}
          />
          {preview ? (
            <img src={preview} alt="Uploaded preview" />
          ) : (
            <>
              <span className="drop-icon">🖼️</span>
              <span className="drop-text">Drop an image here or click to browse</span>
              <span className="drop-hint">Supports PNG, JPG, JPEG, GIF, WebP</span>
            </>
          )}
        </div>
      </div>

      <div className="row" style={{ justifyContent: "center" }}>
        <button className="btn btn-primary" onClick={run}
          disabled={state === "loading" || !image}>
          {state === "loading" ? "Analyzing…" : "Describe image ↗"}
        </button>
        {(preview || state === "done") && (
          <button className="btn btn-sm" onClick={clear}>Clear</button>
        )}
      </div>

      {state !== "idle" && (
        <div>
          <div className="row-between" style={{ marginBottom: 8 }}>
            <label className="field-label" style={{ margin: 0 }}>Description</label>
            {state === "done" && <CopyBtn text={result} />}
          </div>
          <div className={`result-box ${state === "loading" ? "loading" : state === "error" ? "empty" : ""}`}>
            {state === "loading" ? "Gemini is analyzing the image…" : result}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── App Shell ────────────────────────────────────────────────────────────────
const TABS = [
  { id: "coach",    label: "Coach",          component: CoachTab },
  { id: "rewrite",  label: "Rewrite",        component: RewriteTab },
  { id: "prompts",  label: "Prompts",        component: PromptsTab },
  { id: "describe", label: "Describe Image", component: DescribeImageTab },
];

export default function App() {
  const [active, setActive] = useState("coach");
  const [darkMode, setDarkMode] = useState(false);
  const Active = TABS.find(t => t.id === active).component;

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-icon">✍️</div>
        <div>
          <h1>AI Writing Coach</h1>
          <p>Feedback, rewrites, and inspiration — powered by Gemini</p>
        </div>
        <button className="theme-btn" onClick={toggleTheme}>
          {darkMode ? "Light mode" : "Dark mode"}
        </button>
      </header>
      <nav className="tabs">
        {TABS.map(t => (
          <button key={t.id} className={`tab-btn${active === t.id ? " active" : ""}`}
            onClick={() => setActive(t.id)}>{t.label}</button>
        ))}
      </nav>
      <Active />
    </div>
  );
}
