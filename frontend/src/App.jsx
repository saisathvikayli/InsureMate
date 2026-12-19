import { useEffect, useRef, useState } from "react";
import {
  Activity, ArrowUpRight, Bot, Check, FileCheck2, FileText, Files,
  LayoutDashboard, LoaderCircle, LogOut, Menu, MessageCircle, Plus, Scale,
  Send, Shield, ShieldCheck, Sparkles, Trash2, UploadCloud, X,
} from "lucide-react";
import api from "./services/api";
import { useAuth } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import ProfilePage from "./pages/ProfilePage";
import LandingPage from "./pages/LandingPage";

// reusable class strings
const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark disabled:opacity-50";
const card = "rounded-2xl border border-beige-dark bg-white";

function Dashboard() {
  const { user, logout } = useAuth();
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

  const initials = user.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  const loadPolicies = async () => {
    try {
      setLoadingPolicies(true);
      const response = await api.get("/policies");
      setPolicies(response.data);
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
      const response = await api.post("/policies/upload", formData);
      setPolicies((prev) => [response.data, ...prev.filter((p) => p._id !== response.data._id)]);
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
      const response = await api.get(`/policies/${policy._id}`);
      setSelectedPolicy(response.data);
      setMessages([]);
      setActiveTab("policies");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load this policy.");
    }
  };

  const deletePolicy = async (policy) => {
    if (!window.confirm("Delete this policy? This cannot be undone.")) return;
    setError("");
    setSuccess("");
    try {
      await api.delete(`/policies/${policy._id}`);
      setPolicies((prev) => prev.filter((p) => p._id !== policy._id));
      setSelectedIds((prev) => prev.filter((id) => id !== policy._id));
      setComparison(null);
      if (selectedPolicy?._id === policy._id) {
        setSelectedPolicy(null);
        setMessages([]);
      }
      setSuccess("Policy deleted.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete this policy.");
    }
  };

  const sendQuestion = async (e) => {
    e.preventDefault();
    if (!question.trim() || !selectedPolicy || chatLoading) return;
    const currentQuestion = question.trim();
    setQuestion("");
    setMessages((prev) => [...prev, { role: "user", text: currentQuestion }]);
    setChatLoading(true);
    try {
      const response = await api.post("/chat", {
        policyId: selectedPolicy._id,
        question: currentQuestion,
      });
      setMessages((prev) => [...prev, { role: "assistant", text: response.data.answer }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: err.response?.data?.message || "Sorry, I couldn't process that question. Please try again.",
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const toggleCompare = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setComparison(null);
  };

  const compareSelected = async () => {
    if (selectedIds.length < 2) return;
    setCompareLoading(true);
    setError("");
    try {
      const response = await api.post("/compare", { policyIds: selectedIds });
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
    { id: "compare", label: "Compare policies", icon: Scale },
  ];
  const pageLabels = { dashboard: "Overview", policies: "My policies", compare: "Compare policies", profile: "Profile" };

  const goTo = (tab) => {
    setActiveTab(tab);
    setMobileMenu(false);
  };
  const pickFile = () => fileInput.current?.click();

  return (
    <div className="min-h-screen bg-beige-light text-ink">
      {/* sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-beige-dark bg-white p-5 transition-transform lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
            <ShieldCheck size={22} />
          </div>
          <span className="text-xl font-extrabold">
            Insure<span className="text-primary">Mate</span>
          </span>
          <button className="ml-auto rounded-lg p-1 hover:bg-beige lg:hidden" onClick={() => setMobileMenu(false)}>
            <X size={20} />
          </button>
        </div>

        <p className="mb-2 px-3 text-xs font-bold tracking-widest text-muted">WORKSPACE</p>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => goTo(item.id)}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                  active ? "bg-primary-light text-primary-dark" : "text-muted hover:bg-beige"
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.id === "policies" && policies.length > 0 && (
                  <span className="ml-auto rounded-full bg-primary px-2 py-0.5 text-xs text-white">
                    {policies.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-4">
          <div className="rounded-2xl bg-beige p-4">
            <strong className="text-sm">Need a little help?</strong>
            <p className="mb-3 mt-1 text-xs leading-relaxed text-muted">
              Understand your insurance with AI-powered assistance.
            </p>
            <button
              onClick={() => goTo("policies")}
              className="inline-flex items-center gap-1 text-xs font-bold text-primary-dark hover:underline"
            >
              Explore policies <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => goTo("profile")}
              className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 text-left transition hover:bg-beige ${
                activeTab === "profile" ? "bg-primary-light" : ""
              }`}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                {initials}
              </span>
              <span className="min-w-0 text-sm">
                <strong className="block truncate">{user.name}</strong>
                <span className="text-xs text-muted">{user.isGuest ? "Guest session" : "Member"}</span>
              </span>
            </button>
            <button
              onClick={logout}
              title="Log out"
              className="rounded-xl p-2 text-muted transition hover:bg-accent-light hover:text-accent"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setMobileMenu(false)} />
      )}

      {/* main area */}
      <main className="lg:ml-64">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-beige-dark bg-white/90 px-4 py-3 backdrop-blur lg:px-10">
          <button className="rounded-lg p-2 hover:bg-beige lg:hidden" onClick={() => setMobileMenu(true)}>
            <Menu size={22} />
          </button>
          <p className="text-sm text-muted">
            Workspace <span className="mx-1">/</span>
            <strong className="text-ink">{pageLabels[activeTab]}</strong>
          </p>
          <div className="ml-auto flex items-center gap-4">
            <span className="hidden items-center gap-2 text-xs text-muted sm:flex">
              <Shield size={15} className="text-primary" /> Used only to analyse your policy
            </span>
            <button
              onClick={() => goTo("profile")}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-light text-xs font-bold text-primary-dark transition hover:bg-primary hover:text-white"
            >
              {initials}
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-4 py-8 lg:px-10">
          {error && (
            <div className="mb-4 flex items-center gap-3 rounded-xl bg-accent-light px-4 py-3 text-sm font-medium text-accent">
              <X size={17} /> <span className="flex-1">{error}</span>
              <button onClick={() => setError("")}><X size={16} /></button>
            </div>
          )}
          {success && (
            <div className="mb-4 flex items-center gap-3 rounded-xl bg-primary-light px-4 py-3 text-sm font-medium text-primary-dark">
              <Check size={17} /> <span className="flex-1">{success}</span>
              <button onClick={() => setSuccess("")}><X size={16} /></button>
            </div>
          )}

          {/* overview */}
          {activeTab === "dashboard" && (
            <>
              <section className="grid items-center gap-8 rounded-3xl bg-beige p-8 md:grid-cols-[1.5fr_1fr] md:p-12">
                <div>
                  <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold tracking-widest text-primary-dark">
                    <Sparkles size={14} /> YOUR INSURANCE, MADE SIMPLE
                  </p>
                  <h1 className="text-3xl font-extrabold leading-tight md:text-5xl">
                    Understand your coverage. <span className="text-primary">Make confident decisions.</span>
                  </h1>
                  <p className="mt-4 max-w-lg text-muted">
                    Upload your insurance policies, get clear explanations and discover what your coverage really means.
                  </p>
                  <button className={`${btnPrimary} mt-6`} onClick={pickFile}>
                    <UploadCloud size={18} /> {uploading ? "Analysing..." : "Upload a policy"}
                  </button>
                </div>
                <div className="hidden justify-center md:flex">
                  <div className="flex h-44 w-44 items-center justify-center rounded-3xl bg-primary text-white shadow-lg">
                    <ShieldCheck size={84} strokeWidth={1.3} />
                  </div>
                </div>
              </section>

              <section className="mt-6 grid gap-4 sm:grid-cols-3">
                <StatCard icon={Files} label="Total policies" value={policies.length} note="Uploaded documents" />
                <StatCard icon={FileCheck2} label="Analysed policies" value={policies.length} note="AI summaries generated" />
                <StatCard icon={MessageCircle} label="AI assistant" value="Ready" note="Ask questions anytime" />
              </section>

              <section className="mt-10">
                <h2 className="text-xl font-bold">Quick actions</h2>
                <p className="mb-4 text-sm text-muted">Get started with your insurance documents.</p>
                <div className="grid gap-4 md:grid-cols-3">
                  <QuickCard icon={UploadCloud} title="Upload a policy" text="Analyse a PDF and get a simple summary." onClick={pickFile} />
                  <QuickCard icon={MessageCircle} title="Ask AI assistant" text="Get answers based on your policy." onClick={() => goTo("policies")} />
                  <QuickCard icon={Scale} title="Compare policies" text="See policy details side by side." onClick={() => goTo("compare")} accent />
                </div>
              </section>

              <section className="mt-10">
                <div className="mb-4 flex items-end justify-between">
                  <div>
                    <h2 className="text-xl font-bold">Recently uploaded</h2>
                    <p className="text-sm text-muted">Your latest insurance documents.</p>
                  </div>
                  <button className="inline-flex items-center gap-1 text-sm font-bold text-primary-dark hover:underline" onClick={() => goTo("policies")}>
                    View all <ArrowUpRight size={15} />
                  </button>
                </div>
                <PolicyList policies={policies.slice(0, 4)} loading={loadingPolicies} onOpen={openPolicy} />
              </section>
            </>
          )}

          {/* my policies */}
          {activeTab === "policies" && (
            <>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold tracking-widest text-primary-dark">YOUR DOCUMENT LIBRARY</p>
                  <h1 className="text-3xl font-extrabold">My policies</h1>
                  <p className="mt-1 text-sm text-muted">
                    View your uploaded policies, understand their benefits and ask questions.
                  </p>
                </div>
                <button className={btnPrimary} onClick={pickFile}>
                  <Plus size={18} /> Upload policy
                </button>
              </div>

              <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
                <section className={`${card} h-fit p-5`}>
                  <h3 className="font-bold">Your documents</h3>
                  <p className="mb-4 text-xs text-muted">{policies.length} policies uploaded</p>
                  <PolicyList policies={policies} loading={loadingPolicies} onOpen={openPolicy} selectedId={selectedPolicy?._id} />
                  {!loadingPolicies && policies.length === 0 && (
                    <button className={`${btnPrimary} mt-4 w-full`} onClick={pickFile}>
                      <Plus size={17} /> Upload your first policy
                    </button>
                  )}
                </section>

                <section className={`${card} p-6`}>
                  {selectedPolicy ? (
                    <>
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                          <FileText size={22} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary-light px-2 py-0.5 text-xs font-bold text-primary-dark">
                            <Check size={12} /> Analysed
                          </span>
                          <h2 className="mt-1 text-xl font-bold">{summary.policyName || selectedPolicy.fileName}</h2>
                          <p className="text-sm text-muted">{summary.insurer || selectedPolicy.fileName}</p>
                        </div>
                        <button
                          onClick={() => deletePolicy(selectedPolicy)}
                          className="inline-flex items-center gap-1 rounded-xl border border-accent px-3 py-2 text-xs font-semibold text-accent transition hover:bg-accent hover:text-white"
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>

                      <hr className="my-5 border-beige-dark" />
                      <h3 className="font-bold">Policy overview</h3>
                      <p className="mt-2 rounded-xl bg-beige-light p-4 text-sm leading-relaxed">
                        {summary.plainSummary || "No summary available."}
                      </p>

                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <DetailItem label="Policy type" value={summary.policyType} />
                        <DetailItem label="Sum assured" value={summary.sumAssured} />
                        <DetailItem label="Premium" value={summary.premium} />
                        <DetailItem label="Policy term" value={summary.policyTerm} />
                      </div>

                      <DetailList title="What's covered" items={summary.coverage} tone="primary" />
                      <DetailList title="Waiting periods" items={summary.waitingPeriods} tone="neutral" />
                      <DetailList title="Exclusions" items={summary.exclusions} tone="accent" />
                      <DetailList title="Claim conditions" items={summary.claimConditions} tone="primary" />

                      {/* chat */}
                      <div className="mt-8 overflow-hidden rounded-2xl border border-beige-dark">
                        <div className="flex items-center gap-3 bg-beige px-4 py-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white">
                            <Bot size={18} />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold">Ask InsureMate AI</h3>
                            <span className="text-xs text-muted">Answers grounded in your uploaded policy</span>
                          </div>
                        </div>

                        <div className="flex h-80 flex-col gap-3 overflow-y-auto p-4">
                          {messages.length === 0 && (
                            <div className="m-auto max-w-sm text-center">
                              <Sparkles size={22} className="mx-auto text-primary" />
                              <strong className="mt-2 block">What would you like to know?</strong>
                              <p className="mt-1 text-xs text-muted">
                                Ask anything about this policy. I'll explain it in simple language.
                              </p>
                              <div className="mt-3 flex flex-wrap justify-center gap-2">
                                {["What are the exclusions?", "How do I make a claim?", "What happens if I surrender?"].map((q) => (
                                  <button
                                    key={q}
                                    onClick={() => setQuestion(q)}
                                    className="rounded-full border border-beige-dark px-3 py-1 text-xs transition hover:border-primary hover:bg-primary-light"
                                  >
                                    {q}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                              <div
                                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm leading-relaxed ${
                                  msg.role === "user" ? "bg-primary text-white" : "bg-beige"
                                }`}
                              >
                                {msg.text}
                              </div>
                            </div>
                          ))}

                          {chatLoading && (
                            <div className="flex gap-1 self-start rounded-2xl bg-beige px-4 py-3">
                              {[0, 150, 300].map((delay) => (
                                <span
                                  key={delay}
                                  className="h-2 w-2 animate-bounce rounded-full bg-muted"
                                  style={{ animationDelay: `${delay}ms` }}
                                />
                              ))}
                            </div>
                          )}
                          <div ref={chatEnd} />
                        </div>

                        <form className="flex gap-2 border-t border-beige-dark p-3" onSubmit={sendQuestion}>
                          <input
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            placeholder="Ask a question about this policy..."
                            disabled={chatLoading}
                            className="flex-1 rounded-xl border border-beige-dark bg-beige-light px-4 py-2 text-sm outline-none focus:border-primary"
                          />
                          <button
                            type="submit"
                            disabled={!question.trim() || chatLoading}
                            className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white transition hover:bg-primary-dark disabled:opacity-50"
                          >
                            <Send size={17} />
                          </button>
                        </form>
                      </div>
                    </>
                  ) : (
                    <div className="py-16 text-center">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-light text-primary">
                        <FileText size={30} />
                      </div>
                      <h3 className="mt-4 text-lg font-bold">Select a policy</h3>
                      <p className="mx-auto mt-1 max-w-xs text-sm text-muted">
                        Choose a document from your library to view its summary and chat with AI.
                      </p>
                    </div>
                  )}
                </section>
              </div>
            </>
          )}

          {/* compare */}
          {activeTab === "compare" && (
            <>
              <p className="text-xs font-bold tracking-widest text-primary-dark">MAKE INFORMED DECISIONS</p>
              <h1 className="text-3xl font-extrabold">Compare policies</h1>
              <p className="mb-6 mt-1 text-sm text-muted">Understand the differences between your insurance policies.</p>

              <section className={`${card} p-6`}>
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold">Select policies to compare</h3>
                    <span className="text-xs text-muted">Choose at least two uploaded policies.</span>
                  </div>
                  <span className="rounded-full bg-beige px-3 py-1 text-xs font-bold">{selectedIds.length} selected</span>
                </div>

                {loadingPolicies ? (
                  <div className="flex items-center gap-2 text-sm text-muted">
                    <LoaderCircle className="animate-spin" size={18} /> Loading policies...
                  </div>
                ) : policies.length < 2 ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-beige text-primary-dark">
                      <Scale size={26} />
                    </div>
                    <h3 className="mt-3 font-bold">Not enough policies yet</h3>
                    <p className="mx-auto mt-1 max-w-xs text-sm text-muted">
                      Upload at least two policies to compare their coverage, premiums and exclusions.
                    </p>
                    <button className={`${btnPrimary} mt-4`} onClick={pickFile}>
                      <Plus size={17} /> Upload a policy
                    </button>
                  </div>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    {policies.map((policy) => {
                      const chosen = selectedIds.includes(policy._id);
                      return (
                        <button
                          key={policy._id}
                          onClick={() => toggleCompare(policy._id)}
                          className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                            chosen ? "border-primary bg-primary-light" : "border-beige-dark hover:border-primary"
                          }`}
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                              chosen ? "border-primary bg-primary text-white" : "border-beige-dark bg-white"
                            }`}
                          >
                            {chosen && <Check size={14} />}
                          </span>
                          <FileText size={20} className="shrink-0 text-primary" />
                          <span className="min-w-0">
                            <strong className="block truncate text-sm">{policy.summary?.policyName || policy.fileName}</strong>
                            <small className="text-xs text-muted">{policy.summary?.insurer || policy.fileName}</small>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {policies.length >= 2 && (
                  <button
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                    disabled={selectedIds.length < 2 || compareLoading}
                    onClick={compareSelected}
                  >
                    {compareLoading ? <LoaderCircle className="animate-spin" size={17} /> : <Scale size={17} />}
                    Compare selected policies
                  </button>
                )}
              </section>

              {comparison && (
                <section className="mt-8">
                  <h2 className="text-xl font-bold">Comparison results</h2>
                  <p className="mb-4 text-sm text-muted">AI-generated comparison based on your uploaded documents.</p>

                  <div className={`${card} overflow-x-auto`}>
                    <table className="w-full text-left text-sm">
                      <thead className="bg-beige">
                        <tr>
                          <th className="px-4 py-3 font-bold">Feature</th>
                          {comparison.policies?.map((name, i) => (
                            <th key={i} className="px-4 py-3 font-bold">{name}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {comparison.rows?.map((row, i) => (
                          <tr key={i} className="border-t border-beige-dark align-top">
                            <td className="px-4 py-3 font-semibold text-primary-dark">{row.feature}</td>
                            {row.values?.map((value, j) => (
                              <td key={j} className="px-4 py-3">{value}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-6 grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl bg-primary-light p-5">
                      <h3 className="mb-2 flex items-center gap-2 font-bold text-primary-dark">
                        <Check size={17} /> Similarities
                      </h3>
                      {comparison.similarities?.map((item, i) => (
                        <p key={i} className="mt-1 text-sm">• {item}</p>
                      ))}
                    </div>
                    <div className="rounded-2xl bg-accent-light p-5">
                      <h3 className="mb-2 flex items-center gap-2 font-bold text-accent">
                        <Activity size={17} /> Key differences
                      </h3>
                      {comparison.differences?.map((item, i) => (
                        <p key={i} className="mt-1 text-sm">• {item}</p>
                      ))}
                    </div>
                  </div>
                </section>
              )}
            </>
          )}

          {/* profile */}
          {activeTab === "profile" && <ProfilePage policyCount={policies.length} />}

          <p className="mt-12 text-center text-xs text-muted">
            InsureMate is an informational tool, not professional insurance advice. Answers come only from your
            uploaded document. Please confirm important details with your insurer.
          </p>
          <footer className="mt-4 flex flex-col items-center justify-between gap-2 text-xs text-muted sm:flex-row">
            <span>© 2026 InsureMate</span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck size={14} className="text-primary" /> Built to make insurance easier to understand
            </span>
          </footer>
        </div>
      </main>

      <input ref={fileInput} type="file" accept="application/pdf,.pdf" hidden onChange={(e) => uploadPolicy(e.target.files?.[0])} />

      {uploading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-w-sm rounded-2xl bg-white p-8 text-center shadow-xl">
            <LoaderCircle size={34} className="mx-auto animate-spin text-primary" />
            <h3 className="mt-4 text-lg font-bold">Analysing your policy</h3>
            <p className="mt-1 text-sm text-muted">
              Extracting information and generating your AI summary. This may take a moment.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, note }) {
  return (
    <div className={`${card} p-5`}>
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary">
        <Icon size={19} />
      </div>
      <span className="text-sm text-muted">{label}</span>
      <strong className="block text-2xl font-extrabold">{value}</strong>
      <small className="text-xs text-muted">{note}</small>
    </div>
  );
}

function QuickCard({ icon: Icon, title, text, onClick, accent }) {
  return (
    <button
      onClick={onClick}
      className={`${card} flex items-center gap-4 p-5 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
        accent ? "hover:border-accent" : "hover:border-primary"
      }`}
    >
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
          accent ? "bg-accent-light text-accent" : "bg-primary-light text-primary"
        }`}
      >
        <Icon size={20} />
      </div>
      <div className="min-w-0 flex-1">
        <strong className="block text-sm">{title}</strong>
        <span className="text-xs text-muted">{text}</span>
      </div>
      <ArrowUpRight size={18} className="text-muted" />
    </button>
  );
}

function PolicyList({ policies, loading, onOpen, selectedId }) {
  if (loading) {
    return (
      <div className="flex items-center gap-2 p-4 text-sm text-muted">
        <LoaderCircle className="animate-spin" size={18} /> Loading your policies...
      </div>
    );
  }
  if (!policies.length) {
    return (
      <div className="flex items-center gap-2 p-4 text-sm text-muted">
        <FileText size={20} /> No policies uploaded yet.
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      {policies.map((policy) => (
        <button
          key={policy._id}
          onClick={() => onOpen(policy)}
          className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition hover:border-primary hover:bg-primary-light ${
            selectedId === policy._id ? "border-primary bg-primary-light" : "border-beige-dark bg-white"
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-beige text-primary-dark">
            <FileText size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <strong className="block truncate text-sm">{policy.summary?.policyName || policy.fileName}</strong>
            <span className="block truncate text-xs text-muted">{policy.summary?.insurer || policy.fileName}</span>
          </div>
          <span className="hidden text-xs text-muted sm:block">{new Date(policy.createdAt).toLocaleDateString()}</span>
          <ArrowUpRight size={16} className="shrink-0 text-muted" />
        </button>
      ))}
    </div>
  );
}

function DetailItem({ label, value }) {
  return (
    <div className="rounded-xl border border-beige-dark p-3">
      <span className="text-xs text-muted">{label}</span>
      <strong className="block text-sm">{value || "Not mentioned in the document"}</strong>
    </div>
  );
}

// tone decides the bullet colour: primary green, accent red or neutral
function DetailList({ title, items, tone }) {
  const dot = { primary: "bg-primary", accent: "bg-accent", neutral: "bg-beige-dark" }[tone];
  const heading = { primary: "text-primary-dark", accent: "text-accent", neutral: "text-ink" }[tone];
  return (
    <div className="mt-6">
      <h3 className={`mb-2 font-bold ${heading}`}>{title}</h3>
      {Array.isArray(items) && items.length ? (
        <ul className="flex flex-col gap-2">
          {items.map((item, i) => (
            <li key={i} className="flex gap-3 text-sm leading-relaxed">
              <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${dot}`} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">Not mentioned in the document.</p>
      )}
    </div>
  );
}

// decides what to show: loading screen, login page or the dashboard
function App() {
  const { user, loading } = useAuth();
  const [showAuth, setShowAuth] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-beige-light">
        <LoaderCircle size={36} className="animate-spin text-primary" />
      </div>
    );
  }

  if (user) {
    return <Dashboard key={user._id} />;
  }

  if (showAuth) {
    return <AuthPage onBack={() => setShowAuth(false)} />;
  }

  return <LandingPage onStart={() => setShowAuth(true)} />;
}

export default App;