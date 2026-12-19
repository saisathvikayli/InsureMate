import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  Activity, ArrowUpRight, Bot, Check, ChevronDown, CircleHelp,
  FileCheck2, FileText, Files, HeartPulse, LayoutDashboard,
  LoaderCircle, MessageCircle, Plus, Send, ShieldCheck, Shield,
  Sparkles, UploadCloud, X, Scale, Menu, Trash2
} from "lucide-react";
import "./App.css";

const API = "http://localhost:5000/api";

function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [policies, setPolicies] = useState([]);
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loadingPolicies, setLoadingPolicies] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [compareLoading, setCompareLoading] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const fileInput = useRef(null);
  const chatEnd = useRef(null);

  const loadPolicies = async () => {
    try {
      setLoadingPolicies(true);
      const response = await axios.get(`${API}/policies`);
      setPolicies(response.data);
      if (selectedPolicy) {
        const updated = response.data.find(p => p._id === selectedPolicy._id);
        if (updated) setSelectedPolicy(updated);
      }
    } catch {
      setError("Unable to connect to the backend. Make sure the server is running.");
    } finally {
      setLoadingPolicies(false);
    }
  };

  useEffect(() => {
    loadPolicies();
  }, []);

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const uploadPolicy = async (file) => {
    if (!file) return;
    if (file.type !== "application/pdf") {
      setError("Please select a PDF file.");
      return;
    }
    setError("");
    setSuccess("");
    setUploading(true);
    const formData = new FormData();
    formData.append("policy", file);
    try {
      const response = await axios.post(`${API}/policies/upload`, formData);
      setPolicies(prev => [response.data, ...prev.filter(p => p._id !== response.data._id)]);
      setSelectedPolicy(response.data);
      setMessages([]);
      setActiveTab("policies");
      setSuccess("Your policy has been analysed successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Policy upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const openPolicy = async (policy) => {
    setError("");
    setSuccess("");
    try {
      const response = await axios.get(`${API}/policies/${policy._id}`);
      setSelectedPolicy(response.data);
      setMessages([]);
      setActiveTab("policies");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load this policy.");
    }
  };

  const sendQuestion = async (e) => {
    e.preventDefault();
    if (!question.trim() || !selectedPolicy || chatLoading) return;
    const currentQuestion = question.trim();
    setQuestion("");
    setMessages(prev => [...prev, { role: "user", text: currentQuestion }]);
    setChatLoading(true);
    try {
      const response = await axios.post(`${API}/chat`, {
        policyId: selectedPolicy._id,
        question: currentQuestion
      });
      setMessages(prev => [...prev, { role: "assistant", text: response.data.answer }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: "assistant",
        text: err.response?.data?.message || "Sorry, I couldn't process that question. Please try again."
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  const toggleCompare = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
    setComparison(null);
  };

  const compareSelected = async () => {
    if (selectedIds.length < 2) return;
    setCompareLoading(true);
    setError("");
    try {
      const response = await axios.post(`${API}/compare`, { policyIds: selectedIds });
      setComparison(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Comparison failed. Please try again.");
    } finally {
      setCompareLoading(false);
    }
  };

  const summary = selectedPolicy?.summary || {};
  const navItems = [
    { id: "dashboard", label: "Overview", icon: LayoutDashboard },
    { id: "policies", label: "My policies", icon: Files },
    { id: "compare", label: "Compare policies", icon: Scale }
  ];

  const formatDate = (date) => date ? new Date(date).toLocaleDateString() : "Recently added";

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><ShieldCheck size={23} /></div>
          <span>Insure<span className="brand-accent">Mate</span></span>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}><X /></button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <button key={item.id}
                className={`nav-item ${activeTab === item.id ? "active" : ""}`}
                onClick={() => { setActiveTab(item.id); setMobileMenu(false); }}>
                <Icon size={18} />
                <span>{item.label}</span>
                {item.id === "policies" && policies.length > 0 &&
                  <span className="nav-count">{policies.length}</span>}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><CircleHelp size={18} /></div>
            <strong>Need a little help?</strong>
            <p>Understand your insurance with AI-powered assistance.</p>
            <button onClick={() => { setActiveTab("policies"); setMobileMenu(false); }}>
              Explore policies <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="sidebar-footer">
            <div className="avatar">IM</div>
            <div><strong>My workspace</strong><span>Personal account</span></div>
            <ChevronDown size={16} />
          </div>
        </div>
      </aside>

      {mobileMenu && <div className="mobile-overlay" onClick={() => setMobileMenu(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileMenu(true)}><Menu /></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>
            {navItems.find(item => item.id === activeTab)?.label || "Overview"}
          </strong></div>
          <div className="topbar-right">
            <div className="secure-label"><Shield size={15} /> Your documents stay private</div>
            <div className="top-avatar">IM</div>
          </div>
        </header>

        <div className="page-content">
          {error && <div className="alert alert-error"><X size={17} />{error}<button onClick={() => setError("")}><X size={16}/></button></div>}
          {success && <div className="alert alert-success"><Check size={17}/>{success}<button onClick={() => setSuccess("")}><X size={16}/></button></div>}

          {activeTab === "dashboard" && (
            <>
              <section className="welcome-section">
                <div>
                  <div className="eyebrow"><Sparkles size={14}/> YOUR INSURANCE, MADE SIMPLE</div>
                  <h1>Understand your coverage.<br/><span>Make confident decisions.</span></h1>
                  <p>Upload your insurance policies, get clear explanations and discover what your coverage really means.</p>
                  <button className="primary-button" onClick={() => fileInput.current?.click()}>
                    <UploadCloud size={18}/> {uploading ? "Analysing..." : "Upload a policy"} <ArrowUpRight size={16}/>
                  </button>
                </div>
                <div className="welcome-art">
                  <div className="art-orbit orbit-one"></div>
                  <div className="art-orbit orbit-two"></div>
                  <div className="art-shield"><ShieldCheck size={75} strokeWidth={1.2}/></div>
                  <div className="floating-card float-top"><Check size={15}/> Policy protected</div>
                  <div className="floating-card float-bottom"><Sparkles size={15}/> AI-powered insights</div>
                </div>
              </section>

              <section className="stats-grid">
                <div className="stat-card"><div className="stat-icon purple"><Files size={19}/></div><span>Total policies</span><strong>{policies.length}</strong><small>Uploaded documents</small></div>
                <div className="stat-card"><div className="stat-icon green"><FileCheck2 size={19}/></div><span>Analysed policies</span><strong>{policies.length}</strong><small>AI summaries generated</small></div>
                <div className="stat-card"><div className="stat-icon orange"><MessageCircle size={19}/></div><span>AI assistant</span><strong>Ready</strong><small>Ask questions anytime</small></div>
              </section>

              <section className="section-block">
                <div className="section-heading"><div><h2>Quick actions</h2><p>Get started with your insurance documents.</p></div></div>
                <div className="quick-grid">
                  <button className="quick-card" onClick={() => fileInput.current?.click()}><div className="quick-icon purple"><UploadCloud/></div><div><strong>Upload a policy</strong><span>Analyse a PDF and get a simple summary.</span></div><ArrowUpRight size={18}/></button>
                  <button className="quick-card" onClick={() => setActiveTab("policies")}><div className="quick-icon blue"><MessageCircle/></div><div><strong>Ask AI assistant</strong><span>Get answers based on your policy.</span></div><ArrowUpRight size={18}/></button>
                  <button className="quick-card" onClick={() => setActiveTab("compare")}><div className="quick-icon orange"><Scale/></div><div><strong>Compare policies</strong><span>See policy details side by side.</span></div><ArrowUpRight size={18}/></button>
                </div>
              </section>

              <section className="section-block">
                <div className="section-heading"><div><h2>Recently uploaded</h2><p>Your latest insurance documents.</p></div><button className="text-button" onClick={() => setActiveTab("policies")}>View all <ArrowUpRight size={15}/></button></div>
                <PolicyList policies={policies.slice(0, 4)} loading={loadingPolicies} onOpen={openPolicy}/>
              </section>
            </>
          )}

          {activeTab === "policies" && (
            <>
              <div className="page-heading">
                <div><div className="eyebrow">YOUR DOCUMENT LIBRARY</div><h1>My policies</h1><p>View your uploaded policies, understand their benefits and ask questions.</p></div>
                <button className="primary-button" onClick={() => fileInput.current?.click()}><Plus size={18}/> Upload policy</button>
              </div>
              <div className="policy-layout">
                <section className="policy-library">
                  <div className="panel-heading"><div><h3>Your documents</h3><span>{policies.length} policies uploaded</span></div></div>
                  <PolicyList policies={policies} loading={loadingPolicies} onOpen={openPolicy} selectedId={selectedPolicy?._id}/>
                  {!loadingPolicies && policies.length === 0 && <EmptyState onUpload={() => fileInput.current?.click()}/>}
                </section>
                <section className="policy-detail">
                  {selectedPolicy ? (
                    <>
                      <div className="detail-top"><div className="document-icon"><FileText size={22}/></div><div><span className="status-pill"><Check size={12}/> Analysed</span><h2>{summary.policyName || selectedPolicy.fileName}</h2><p>{summary.insurer || selectedPolicy.fileName}</p></div></div>
                      <div className="detail-divider"/>
                      <h3>Policy overview</h3>
                      <p className="plain-summary">{summary.plainSummary || "No summary available."}</p>
                      <div className="detail-grid">
                        <DetailItem label="Policy type" value={summary.policyType}/>
                        <DetailItem label="Sum assured" value={summary.sumAssured}/>
                        <DetailItem label="Premium" value={summary.premium}/>
                        <DetailItem label="Policy term" value={summary.policyTerm}/>
                      </div>
                      <DetailList title="What's covered" items={summary.coverage}/>
                      <DetailList title="Waiting periods" items={summary.waitingPeriods}/>
                      <DetailList title="Exclusions" items={summary.exclusions}/>
                      <DetailList title="Claim conditions" items={summary.claimConditions}/>
                      <div className="chat-panel">
                        <div className="chat-title"><div className="bot-avatar"><Bot size={19}/></div><div><h3>Ask InsureMate AI</h3><span>Answers grounded in your uploaded policy</span></div><span className="online-dot"/></div>
                        <div className="chat-messages">
                          {messages.length === 0 && <div className="chat-empty"><Sparkles size={21}/><strong>What would you like to know?</strong><p>Ask anything about this policy. I'll explain it in simple language.</p><div className="suggestion-chips">{["What are the exclusions?","How do I make a claim?","What happens if I surrender?"].map(q => <button key={q} onClick={() => setQuestion(q)}>{q}</button>)}</div></div>}
                          {messages.map((msg, i) => <div key={i} className={`chat-message ${msg.role}`}><div className="message-avatar">{msg.role === "assistant" ? <Bot size={15}/> : "You"}</div><div className="message-text">{msg.text}</div></div>)}
                          {chatLoading && <div className="chat-message assistant"><div className="message-avatar"><Bot size={15}/></div><div className="message-text typing"><span/><span/><span/></div></div>}
                          <div ref={chatEnd}/>
                        </div>
                        <form className="chat-input" onSubmit={sendQuestion}><input value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ask a question about this policy..." disabled={chatLoading}/><button type="submit" disabled={!question.trim() || chatLoading}><Send size={17}/></button></form>
                      </div>
                    </>
                  ) : <div className="select-placeholder"><div className="placeholder-icon"><FileText size={30}/></div><h3>Select a policy</h3><p>Choose a document from your library to view its summary and chat with AI.</p></div>}
                </section>
              </div>
            </>
          )}

          {activeTab === "compare" && (
            <>
              <div className="page-heading"><div><div className="eyebrow">MAKE INFORMED DECISIONS</div><h1>Compare policies</h1><p>Understand the differences between your insurance policies.</p></div></div>
              <section className="compare-selector">
                <div className="panel-heading"><div><h3>Select policies to compare</h3><span>Choose at least two uploaded policies.</span></div><span className="selection-count">{selectedIds.length} selected</span></div>
                {loadingPolicies ? <div className="loading-state"><LoaderCircle className="spin"/> Loading policies...</div> : policies.length < 2 ? <div className="empty-state"><div className="placeholder-icon"><Scale size={28}/></div><h3>Not enough policies yet</h3><p>Upload at least two policies to compare their coverage, premiums and exclusions.</p><button className="primary-button" onClick={() => fileInput.current?.click()}><Plus size={17}/> Upload a policy</button></div> : (
                  <div className="compare-options">{policies.map(policy => <button key={policy._id} className={`compare-option ${selectedIds.includes(policy._id) ? "chosen" : ""}`} onClick={() => toggleCompare(policy._id)}><span className="check-box">{selectedIds.includes(policy._id) && <Check size={14}/>}</span><FileText size={20}/><span><strong>{policy.summary?.policyName || policy.fileName}</strong><small>{policy.summary?.insurer || policy.fileName}</small></span></button>)}</div>
                )}
                {policies.length >= 2 && <button className="primary-button compare-button" disabled={selectedIds.length < 2 || compareLoading} onClick={compareSelected}>{compareLoading ? <LoaderCircle className="spin" size={17}/> : <Scale size={17}/>} Compare selected policies</button>}
              </section>
              {comparison && <section className="comparison-result"><div className="section-heading"><div><h2>Comparison results</h2><p>AI-generated comparison based on your uploaded documents.</p></div></div><div className="table-wrap"><table><thead><tr><th>Feature</th>{comparison.policies?.map((name, i) => <th key={i}>{name}</th>)}</tr></thead><tbody>{comparison.rows?.map((row, i) => <tr key={i}><td>{row.feature}</td>{row.values?.map((value, j) => <td key={j}>{value}</td>)}</tr>)}</tbody></table></div><div className="comparison-insights"><div><h3><Check size={17}/> Similarities</h3>{comparison.similarities?.map((item, i) => <p key={i}>• {item}</p>)}</div><div><h3><Activity size={17}/> Key differences</h3>{comparison.differences?.map((item, i) => <p key={i}>• {item}</p>)}</div></div></section>}
            </>
          )}
          <footer className="page-footer"><span>© 2026 InsureMate</span><span><ShieldCheck size={14}/> Built to make insurance easier to understand</span></footer>
        </div>
      </main>

      <input ref={fileInput} type="file" accept="application/pdf,.pdf" hidden onChange={e => uploadPolicy(e.target.files?.[0])}/>
      {uploading && <div className="upload-overlay"><div className="upload-modal"><div className="upload-spinner"><LoaderCircle size={30}/></div><h3>Analysing your policy</h3><p>Extracting information and generating your AI summary. This may take a moment.</p></div></div>}
    </div>
  );
}

function PolicyList({ policies, loading, onOpen, selectedId }) {
  if (loading) return <div className="loading-state"><LoaderCircle className="spin"/> Loading your policies...</div>;
  if (!policies.length) return <div className="empty-inline"><FileText size={24}/><span>No policies uploaded yet.</span></div>;
  return <div className="policy-list">{policies.map(policy => <button key={policy._id} className={`policy-row ${selectedId === policy._id ? "selected" : ""}`} onClick={() => onOpen(policy)}><div className="policy-file-icon"><FileText size={20}/></div><div className="policy-row-info"><strong>{policy.summary?.policyName || policy.fileName}</strong><span>{policy.summary?.insurer || policy.fileName}</span></div><span className="policy-date">{new Date(policy.createdAt).toLocaleDateString()}</span><ArrowUpRight size={16}/></button>)}</div>;
}

function DetailItem({ label, value }) {
  return <div className="detail-item"><span>{label}</span><strong>{value || "Not mentioned in the document"}</strong></div>;
}

function DetailList({ title, items }) {
  return <div className="detail-list"><h3>{title}</h3>{Array.isArray(items) && items.length ? <ul>{items.map((item, i) => <li key={i}>{item}</li>)}</ul> : <p>Not mentioned in the document.</p>}</div>;
}

function EmptyState({ onUpload }) {
  return <div className="empty-state"><div className="placeholder-icon"><UploadCloud size={28}/></div><h3>Your policy library is empty</h3><p>Upload your first insurance PDF to get a clear, AI-generated summary.</p><button className="primary-button" onClick={onUpload}><Plus size={17}/> Upload your first policy</button></div>;
}

export default App;