import { useState, useEffect, useRef } from "react";

const TOPICS = [
  { name: "Bone Ablation", color: "#E8453C", bg: "#FEF0EF" },
  { name: "Spine Ablation", color: "#2F6CE5", bg: "#EDF2FE" },
  { name: "Nerve Ablation", color: "#7C3AED", bg: "#F3EEFE" },
  { name: "Microwave Technology", color: "#D97706", bg: "#FEF7EC" },
  { name: "Clinical Outcomes", color: "#16A34A", bg: "#EFFCF3" },
  { name: "Competitive Landscape", color: "#CA8A04", bg: "#FEFCE8" },
  { name: "Regulatory / FDA", color: "#64748B", bg: "#F1F5F9" },
  { name: "Market Analysis", color: "#DB2777", bg: "#FDF2F8" },
  { name: "IP / Patents", color: "#92400E", bg: "#FEF3E2" },
];

const RESEARCHERS = ["Manushi", "Aayushi", "Noah", "Palomi", "Caitlin", "Bentley"];

function getTopicStyle(name) {
  return TOPICS.find((t) => t.name === name) || { color: "#64748B", bg: "#F1F5F9" };
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// ─── API Functions (via Netlify Functions) ───

async function fetchFindings() {
  try {
    const response = await fetch('/.netlify/functions/get-findings');
    if (!response.ok) {
      console.error('API error:', response.status);
      return null;
    }
    return await response.json();
  } catch (err) {
    console.error('Fetch error:', err);
    return null;
  }
}

async function createFinding(finding) {
  try {
    const response = await fetch('/.netlify/functions/create-finding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(finding),
    });
    return response.ok;
  } catch (err) {
    console.error('Create error:', err);
    return false;
  }
}

// ─── Components ───

function TopicPill({ name, selected, onClick, small }) {
  const s = getTopicStyle(name);
  return (
    <button onClick={onClick} style={{
      display: "inline-flex", alignItems: "center", padding: small ? "2px 10px" : "5px 14px",
      borderRadius: 100, border: selected ? `2px solid ${s.color}` : "2px solid transparent",
      background: s.bg, color: s.color, fontSize: small ? 11 : 13, fontWeight: 600,
      cursor: onClick ? "pointer" : "default", transition: "all 0.2s",
      fontFamily: "'DM Sans', sans-serif", whiteSpace: "nowrap",
      opacity: selected || !onClick ? 1 : 0.6,
    }}>{name}</button>
  );
}

const Icon = ({ d, size = 18, sw = 2.2 }) => (
  <svg width={size} height={size} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

function Spinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
      <div style={{
        width: 32, height: 32, borderRadius: "50%",
        border: "3px solid #E8ECF1", borderTopColor: "#2F6CE5",
        animation: "spin 0.8s linear infinite",
      }} />
    </div>
  );
}

function FindingCard({ item, onClick, index }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div onClick={onClick}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{
        background: "#fff", borderRadius: 16, padding: "24px 26px",
        cursor: "pointer", border: `1px solid ${hovered ? "#D0D7E1" : "#E8ECF1"}`,
        transition: "all 0.25s cubic-bezier(0.4,0,0.2,1)",
        transform: hovered ? "translateY(-3px)" : "none",
        boxShadow: hovered ? "0 12px 40px rgba(0,0,0,0.08)" : "none",
        animation: `fadeSlideIn 0.4s ease both`, animationDelay: `${index * 0.05}s`,
      }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {item.topics.map((t) => <TopicPill key={t} name={t} small />)}
      </div>
      <h3 style={{
        fontSize: 17, fontWeight: 700, color: "#0F172A", margin: "0 0 10px 0",
        lineHeight: 1.35, fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.02em",
      }}>{item.finding}</h3>
      <p style={{
        fontSize: 14, color: "#64748B", margin: 0, lineHeight: 1.6,
        display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical",
        overflow: "hidden", fontFamily: "'DM Sans', sans-serif",
      }}>{item.summary}</p>
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        marginTop: 16, paddingTop: 14, borderTop: "1px solid #F1F5F9",
      }}>
        <span style={{ fontSize: 12, color: "#94A3B8", fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>
          {item.researcher}
        </span>
        <span style={{ fontSize: 12, color: "#CBD5E1", fontFamily: "'DM Sans', sans-serif" }}>
          {formatDate(item.date)}
        </span>
      </div>
    </div>
  );
}

function FindingDetail({ item, onBack }) {
  return (
    <div style={{ animation: "fadeSlideIn 0.3s ease both" }}>
      <button onClick={onBack} style={{
        display: "inline-flex", alignItems: "center", gap: 8,
        background: "none", border: "none", color: "#64748B",
        fontSize: 14, fontWeight: 600, cursor: "pointer",
        padding: "8px 0", marginBottom: 20, fontFamily: "'DM Sans', sans-serif",
      }}>
        <Icon d="M19 12H5M12 5l-7 7 7 7" size={16} sw={2.5} /> Back to findings
      </button>
      <div style={{
        background: "#fff", borderRadius: 20, padding: "36px 40px", border: "1px solid #E8ECF1",
      }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
          {item.topics.map((t) => <TopicPill key={t} name={t} />)}
        </div>
        <h1 style={{
          fontSize: 28, fontWeight: 800, color: "#0F172A", margin: "0 0 8px 0",
          lineHeight: 1.25, fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.03em",
        }}>{item.finding}</h1>
        <div style={{
          display: "flex", gap: 20, alignItems: "center", marginBottom: 28,
          paddingBottom: 24, borderBottom: "1px solid #F1F5F9",
        }}>
          <span style={{ fontSize: 14, color: "#64748B", fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>
            {item.researcher}
          </span>
          <span style={{ fontSize: 13, color: "#CBD5E1" }}>•</span>
          <span style={{ fontSize: 14, color: "#94A3B8", fontFamily: "'DM Sans', sans-serif" }}>
            {formatDate(item.date)}
          </span>
        </div>
        <p style={{
          fontSize: 16, color: "#334155", lineHeight: 1.75, margin: "0 0 28px 0",
          fontFamily: "'DM Sans', sans-serif",
        }}>{item.summary}</p>
        {item.source && (
          <a href={item.source} target="_blank" rel="noopener noreferrer" style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            color: "#2F6CE5", fontSize: 14, fontWeight: 600,
            textDecoration: "none", padding: "10px 18px", borderRadius: 10,
            background: "#EDF2FE", fontFamily: "'DM Sans', sans-serif",
          }}>
            <Icon d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" size={13} /> View Source
          </a>
        )}
      </div>
    </div>
  );
}

function SubmitForm({ onSubmit, onCancel, allTopicNames, onAddTopic }) {
  const [finding, setFinding] = useState("");
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [researcher, setResearcher] = useState("");
  const [summary, setSummary] = useState("");
  const [source, setSource] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const toggleTopic = (name) => setSelectedTopics((p) => p.includes(name) ? p.filter((t) => t !== name) : [...p, name]);

  const addCustomTopic = () => {
    const t = customTopic.trim();
    if (t && !allTopicNames.includes(t)) { onAddTopic(t); setSelectedTopics((p) => [...p, t]); setCustomTopic(""); }
  };

  const handleSubmit = async () => {
    if (!finding || !selectedTopics.length || !researcher || !summary) return;
    setSubmitting(true);
    
    const item = { 
      id: `local-${Date.now()}`, 
      finding, 
      topics: selectedTopics, 
      researcher, 
      summary, 
      source, 
      date: new Date().toISOString().split("T")[0] 
    };
    
    const success = await createFinding(item);
    
    if (success) {
      onSubmit(item);
      setSubmitting(false);
      setSubmitted(true);
      setTimeout(() => { setSubmitted(false); onCancel(); }, 1500);
    } else {
      setSubmitting(false);
      alert('Failed to save to Notion. Please try again.');
    }
  };

  const isValid = finding && selectedTopics.length > 0 && researcher && summary;

  if (submitted) {
    return (
      <div style={{ textAlign: "center", padding: "80px 40px", animation: "fadeSlideIn 0.3s ease both" }}>
        <div style={{
          width: 72, height: 72, borderRadius: "50%", background: "#EFFCF3",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 20px", fontSize: 32, color: "#16A34A",
        }}>✓</div>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: "#0F172A", margin: "0 0 8px 0", fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.03em" }}>
          Finding Added
        </h2>
        <p style={{ color: "#64748B", fontSize: 15, fontFamily: "'DM Sans', sans-serif" }}>
          Saved to Notion — your team can see it now.
        </p>
      </div>
    );
  }

  const inputStyle = {
    width: "100%", padding: "12px 16px", borderRadius: 12,
    border: "2px solid #E8ECF1", fontSize: 15, fontFamily: "'DM Sans', sans-serif",
    color: "#0F172A", background: "#FAFBFC", outline: "none",
    transition: "border-color 0.2s, background 0.2s", boxSizing: "border-box",
  };
  const labelStyle = {
    fontSize: 13, fontWeight: 700, color: "#475569", marginBottom: 8,
    display: "block", fontFamily: "'DM Sans', sans-serif",
    letterSpacing: "0.02em", textTransform: "uppercase",
  };
  const focus = (e) => { e.target.style.borderColor = "#2F6CE5"; e.target.style.background = "#fff"; };
  const blur = (e) => { e.target.style.borderColor = "#E8ECF1"; e.target.style.background = "#FAFBFC"; };

  return (
    <div style={{ animation: "fadeSlideIn 0.3s ease both" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: "#0F172A", margin: 0, fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.03em" }}>
            New Finding
          </h2>
          <p style={{ color: "#94A3B8", fontSize: 14, margin: "4px 0 0 0", fontFamily: "'DM Sans', sans-serif" }}>
            Share what you discovered — saves directly to Notion
          </p>
        </div>
        <button onClick={onCancel} style={{
          background: "#F1F5F9", border: "none", borderRadius: 10,
          width: 38, height: 38, display: "flex", alignItems: "center",
          justifyContent: "center", cursor: "pointer", color: "#64748B",
        }}>
          <Icon d="M18 6L6 18M6 6l12 12" size={16} sw={2.5} />
        </button>
      </div>

      <div style={{
        background: "#fff", borderRadius: 20, padding: "32px 36px",
        border: "1px solid #E8ECF1", display: "flex", flexDirection: "column", gap: 26,
      }}>
        <div>
          <label style={labelStyle}>What did you find?</label>
          <input value={finding} onChange={(e) => setFinding(e.target.value)}
            placeholder="e.g., Certus 140 shows 94% complete ablation rate in bone tumors"
            style={inputStyle} onFocus={focus} onBlur={blur} />
        </div>

        <div>
          <label style={labelStyle}>Topics</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            {allTopicNames.map((t) => (
              <TopicPill key={t} name={t} selected={selectedTopics.includes(t)} onClick={() => toggleTopic(t)} />
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input value={customTopic} onChange={(e) => setCustomTopic(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addCustomTopic()}
              placeholder="+ Add a new topic..."
              style={{ ...inputStyle, flex: 1, padding: "8px 14px", fontSize: 13 }}
              onFocus={focus} onBlur={blur} />
            {customTopic.trim() && (
              <button onClick={addCustomTopic} style={{
                background: "#F1F5F9", border: "none", borderRadius: 10,
                padding: "8px 14px", fontSize: 13, fontWeight: 600,
                color: "#475569", cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
              }}>Add</button>
            )}
          </div>
        </div>

        <div>
          <label style={labelStyle}>Your Name</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {RESEARCHERS.map((r) => (
              <button key={r} onClick={() => setResearcher(r)} style={{
                padding: "8px 18px", borderRadius: 10,
                border: researcher === r ? "2px solid #0F172A" : "2px solid #E8ECF1",
                background: researcher === r ? "#0F172A" : "#FAFBFC",
                color: researcher === r ? "#fff" : "#64748B",
                fontSize: 13, fontWeight: 600, cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s",
              }}>{r}</button>
            ))}
          </div>
        </div>

        <div>
          <label style={labelStyle}>Summary & Key Takeaways</label>
          <textarea value={summary} onChange={(e) => setSummary(e.target.value)}
            placeholder="What's the key takeaway? Why does it matter for NeuWave?"
            rows={4} style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6 }}
            onFocus={focus} onBlur={blur} />
        </div>

        <div>
          <label style={labelStyle}>Source / Citation</label>
          <input value={source} onChange={(e) => setSource(e.target.value)}
            placeholder="https://..." style={inputStyle} onFocus={focus} onBlur={blur} />
        </div>

        <button onClick={handleSubmit} disabled={!isValid || submitting} style={{
          width: "100%", padding: "14px 24px", borderRadius: 14, border: "none",
          background: isValid ? "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)" : "#E2E8F0",
          color: isValid ? "#fff" : "#94A3B8", fontSize: 15, fontWeight: 700,
          cursor: isValid && !submitting ? "pointer" : "not-allowed",
          fontFamily: "'DM Sans', sans-serif", transition: "all 0.3s",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          opacity: submitting ? 0.7 : 1,
        }}>
          {submitting ? "Saving to Notion..." : <>Submit Finding <Icon d="M5 12h14M13 6l6 6-6 6" size={14} sw={2.5} /></>}
        </button>
      </div>
    </div>
  );
}

// ─── Main App ───

export default function App() {
  const [view, setView] = useState("browse");
  const [search, setSearch] = useState("");
  const [activeTopics, setActiveTopics] = useState([]);
  const [activeResearcher, setActiveResearcher] = useState("");
  const [findings, setFindings] = useState([]);
  const [selectedFinding, setSelectedFinding] = useState(null);
  const [loading, setLoading] = useState(true);
  const [allTopicNames, setAllTopicNames] = useState(TOPICS.map((t) => t.name));
  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    
    (async () => {
      setLoading(true);
      const data = await fetchFindings();
      if (data && data.length > 0) {
        setFindings(data);
        const names = new Set(allTopicNames);
        data.forEach((f) => f.topics.forEach((t) => names.add(t)));
        setAllTopicNames([...names]);
      }
      setLoading(false);
    })();
  }, []);

  const toggleTopic = (n) => setActiveTopics((p) => p.includes(n) ? p.filter((t) => t !== n) : [...p, n]);

  const filtered = findings.filter((item) => {
    const s = !search || [item.finding, item.summary, item.researcher].some((f) => f.toLowerCase().includes(search.toLowerCase()));
    const t = !activeTopics.length || item.topics.some((tp) => activeTopics.includes(tp));
    const r = !activeResearcher || item.researcher === activeResearcher;
    return s && t && r;
  });

  const clearFilters = () => { setSearch(""); setActiveTopics([]); setActiveResearcher(""); };
  const hasFilters = search || activeTopics.length > 0 || activeResearcher;

  const refresh = async () => {
    setLoading(true);
    const data = await fetchFindings();
    if (data && data.length > 0) {
      setFindings(data);
      const names = new Set(allTopicNames);
      data.forEach((f) => f.topics.forEach((t) => names.add(t)));
      setAllTopicNames([...names]);
    }
    setLoading(false);
  };

  const handleAddFinding = (item) => {
    setFindings((prev) => [item, ...prev]);
    const newTopics = item.topics.filter(t => !allTopicNames.includes(t));
    if (newTopics.length > 0) {
      setAllTopicNames(prev => [...prev, ...newTopics]);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(180deg, #F6F8FB 0%, #EEF1F6 100%)",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <style>{`
        @keyframes fadeSlideIn { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        @keyframes spin { to { transform:rotate(360deg); } }
        * { box-sizing:border-box; }
        ::placeholder { color:#94A3B8; }
        input:focus, textarea:focus { outline:none; }
      `}</style>

      {/* Header */}
      <div style={{ padding: "32px 40px 0", maxWidth: 960, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#94A3B8", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 6 }}>
              NeuWave Medical Research
            </div>
            <h1 style={{ fontSize: 32, fontWeight: 800, color: "#0F172A", margin: "0 0 10px 0", letterSpacing: "-0.04em", lineHeight: 1.1 }}>
              Knowledge Base
            </h1>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                padding: "4px 12px 4px 8px", borderRadius: 8,
                background: "#F8FAFC", border: "1px solid #E8ECF1",
                fontSize: 11, fontWeight: 600, color: "#94A3B8",
              }}>
                <span style={{ fontSize: 14 }}>📋</span> Synced with Notion
              </div>
              {!loading && (
                <button onClick={refresh} title="Refresh from Notion" style={{
                  background: "#F8FAFC", border: "1px solid #E8ECF1", borderRadius: 8,
                  width: 30, height: 30, display: "flex", alignItems: "center",
                  justifyContent: "center", cursor: "pointer", color: "#94A3B8",
                }}>
                  <Icon d="M21 2v6h-6M3 12a9 9 0 0115.36-6.36L21 8M3 22v-6h6M21 12a9 9 0 01-15.36 6.36L3 16" size={15} />
                </button>
              )}
            </div>
          </div>
          <button
            onClick={() => { setView(view === "submit" ? "browse" : "submit"); setSelectedFinding(null); }}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "12px 22px", borderRadius: 14, border: "none",
              background: view === "submit" ? "#E2E8F0" : "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
              color: view === "submit" ? "#475569" : "#fff",
              fontSize: 14, fontWeight: 700, cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s",
              boxShadow: view === "submit" ? "none" : "0 4px 20px rgba(15,23,42,0.2)",
            }}>
            {view === "submit" ? <><Icon d="M19 12H5M12 5l-7 7 7 7" size={16} sw={2.5} /> Browse Findings</> : <><Icon d="M12 5v14M5 12h14" size={18} sw={2.5} /> Add Finding</>}
          </button>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "0 40px 60px", maxWidth: 960, margin: "0 auto" }}>
        {view === "submit" ? (
          <SubmitForm onSubmit={handleAddFinding} onCancel={() => setView("browse")} allTopicNames={allTopicNames} onAddTopic={(n) => setAllTopicNames((p) => [...p, n])} />
        ) : selectedFinding ? (
          <FindingDetail item={selectedFinding} onBack={() => setSelectedFinding(null)} />
        ) : (
          <>
            {/* Search */}
            <div style={{ position: "relative", marginBottom: 20 }}>
              <div style={{ position: "absolute", left: 18, top: "50%", transform: "translateY(-50%)", color: "#94A3B8", display: "flex" }}>
                <Icon d="M21 21l-4.35-4.35M11 4a7 7 0 110 14 7 7 0 010-14z" />
              </div>
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search all findings..."
                style={{
                  width: "100%", padding: "15px 18px 15px 48px", borderRadius: 16,
                  border: "2px solid #E8ECF1", fontSize: 15, fontFamily: "'DM Sans', sans-serif",
                  color: "#0F172A", background: "#fff", outline: "none", boxSizing: "border-box",
                  transition: "border-color 0.2s, box-shadow 0.2s",
                }}
                onFocus={(e) => { e.target.style.borderColor = "#2F6CE5"; e.target.style.boxShadow = "0 0 0 4px rgba(47,108,229,0.08)"; }}
                onBlur={(e) => { e.target.style.borderColor = "#E8ECF1"; e.target.style.boxShadow = "none"; }}
              />
              {search && (
                <button onClick={() => setSearch("")} style={{
                  position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
                  background: "none", border: "none", color: "#94A3B8", cursor: "pointer", display: "flex", padding: 4,
                }}><Icon d="M18 6L6 18M6 6l12 12" size={16} sw={2.5} /></button>
              )}
            </div>

            {/* Topic filters */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
              {allTopicNames.map((t) => (
                <TopicPill key={t} name={t} selected={activeTopics.includes(t)} onClick={() => toggleTopic(t)} />
              ))}
            </div>

            {/* Researcher filter */}
            <div style={{ marginBottom: 28, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#94A3B8", marginRight: 4 }}>By:</span>
              {RESEARCHERS.map((r) => (
                <button key={r} onClick={() => setActiveResearcher(activeResearcher === r ? "" : r)} style={{
                  padding: "4px 12px", borderRadius: 8,
                  border: activeResearcher === r ? "1.5px solid #0F172A" : "1.5px solid transparent",
                  background: activeResearcher === r ? "#0F172A" : "transparent",
                  color: activeResearcher === r ? "#fff" : "#94A3B8",
                  fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                }}>{r}</button>
              ))}
              {hasFilters && (
                <button onClick={clearFilters} style={{
                  padding: "4px 12px", borderRadius: 8, border: "none",
                  background: "#FEF0EF", color: "#E8453C",
                  fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", marginLeft: 4,
                }}>Clear all</button>
              )}
            </div>

            {loading ? <Spinner /> : (
              <>
                <div style={{ fontSize: 13, color: "#94A3B8", marginBottom: 18, fontWeight: 500 }}>
                  {filtered.length} finding{filtered.length !== 1 ? "s" : ""}{hasFilters ? " matching filters" : ""}
                </div>
                {filtered.length > 0 ? (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 16 }}>
                    {filtered.map((item, i) => (
                      <FindingCard key={item.id} item={item} index={i} onClick={() => setSelectedFinding(item)} />
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: "center", padding: "60px 40px", color: "#94A3B8" }}>
                    <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.5 }}>🔍</div>
                    <p style={{ fontSize: 16, fontWeight: 600, margin: "0 0 4px 0" }}>No findings yet</p>
                    <p style={{ fontSize: 14, margin: 0 }}>
                      <button onClick={() => setView("submit")} style={{
                        background: "none", border: "none", color: "#2F6CE5",
                        fontWeight: 600, cursor: "pointer", fontSize: 14, padding: 0,
                      }}>Add your first finding</button>
                    </p>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
