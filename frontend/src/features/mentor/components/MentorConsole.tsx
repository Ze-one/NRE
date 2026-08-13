import { useState } from "react";
import { CheckCircle, Clock, FileText, MessageSquare, XCircle } from "lucide-react";

const submissions = [
  {
    id: "SUB-0041",
    trainee: "Jean Marc",
    scenario: "VLAN Trunk Failure at Branch Office",
    submitted: "2026-06-16 14:32",
    status: "pending",
    attempt: 2,
    checklist: [
      { item: "Topology screenshot uploaded", done: true },
      { item: "IP addressing table completed", done: true },
      { item: "Required commands submitted", done: true },
      { item: "Successful ping screenshot", done: false },
      { item: "Root cause explanation written", done: true },
      { item: "Final report submitted", done: true },
    ],
    evidence: [
      { type: "text", label: "Root Cause", value: "The VLAN 20 was missing from the allowed VLAN list on the trunk interface between SW1 and HQ-R1. The technician removed it during cleanup." },
      { type: "code", label: "Fix Applied", value: "SW1(config)# interface g0/1\nSW1(config-if)# switchport trunk allowed vlan add 20" },
      { type: "text", label: "Verification", value: "Ran 'show interfaces trunk' and confirmed VLAN 20 is now in the allowed list. Pinged from PC-Finance to server 192.168.20.10 — successful." },
    ],
    autoScore: 72,
  },
  {
    id: "SUB-0038",
    trainee: "Amara Diallo",
    scenario: "SSH Hardening Audit on Network Devices",
    submitted: "2026-06-15 09:14",
    status: "pending",
    attempt: 1,
    checklist: [
      { item: "show running-config section line vty", done: true },
      { item: "show ip ssh output submitted", done: true },
      { item: "SSH login screenshot", done: true },
      { item: "Hardening explanation written", done: false },
      { item: "Before/after config comparison", done: false },
    ],
    evidence: [
      { type: "code", label: "SSH Configuration Applied", value: "SW1(config)# crypto key generate rsa modulus 2048\nSW1(config)# ip ssh version 2\nSW1(config)# line vty 0 4\nSW1(config-line)# transport input ssh" },
    ],
    autoScore: 58,
  },
];

const rubric = [
  { category: "Configuration Correctness", maxPts: 20 },
  { category: "Troubleshooting Logic", maxPts: 20 },
  { category: "Evidence Quality", maxPts: 15 },
  { category: "Security Awareness", maxPts: 15 },
  { category: "Documentation", maxPts: 15 },
  { category: "Professional Explanation", maxPts: 15 },
];

export function MentorConsole() {
  const [selected, setSelected] = useState(submissions[0]);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState({ well: "", missing: "", correct: "", next: "" });
  const [decision, setDecision] = useState<"approve" | "return" | "fail" | null>(null);

  const totalScore = rubric.reduce((sum, r) => sum + (scores[r.category] || 0), 0);
  const maxTotal = rubric.reduce((sum, r) => sum + r.maxPts, 0);

  return (
    <div className="p-6 space-y-5">
      <div className="border-b border-border pb-4">
        <p className="text-muted-foreground text-xs font-mono tracking-widest uppercase">EDMAPRA NRE // MENTOR REVIEW CONSOLE</p>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.75rem", letterSpacing: "0.04em" }} className="text-foreground mt-1">
          Mentor Review Console
        </h1>
        <p className="text-muted-foreground text-sm font-mono mt-0.5">2 submissions pending review</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Submission list */}
        <div className="bg-card border border-border">
          <div className="border-b border-border px-4 py-3">
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">Pending Review</h2>
          </div>
          <div className="divide-y divide-border">
            {submissions.map((s) => (
              <button key={s.id} onClick={() => setSelected(s)} className={`w-full text-left px-4 py-3 hover:bg-secondary/50 transition-colors ${selected.id === s.id ? "bg-secondary/80 border-l-2 border-primary" : ""}`}>
                <p className="text-foreground text-sm font-mono leading-snug">{s.trainee}</p>
                <p className="text-muted-foreground text-xs font-mono mt-0.5 leading-snug truncate">{s.scenario}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <Clock size={10} className="text-muted-foreground" />
                  <span className="text-muted-foreground text-xs font-mono">{s.submitted.split(" ")[0]}</span>
                  <span className="text-xs font-mono px-1.5 py-0.5 bg-amber-900/30 text-amber-400 border border-amber-700/40">PENDING</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Main review area */}
        <div className="lg:col-span-3 space-y-4">
          {/* Header */}
          <div className="bg-card border border-border px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-foreground font-mono text-sm">{selected.scenario}</p>
              <p className="text-muted-foreground text-xs font-mono mt-0.5">{selected.trainee} &nbsp;·&nbsp; Attempt {selected.attempt} &nbsp;·&nbsp; {selected.id}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground text-xs font-mono">Auto-score:</span>
              <span className={`font-mono text-sm ${selected.autoScore >= 70 ? "text-accent" : "text-amber-400"}`}>{selected.autoScore}/100</span>
            </div>
          </div>

          {/* Checklist */}
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3">
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">Submission Checklist</h3>
            </div>
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {selected.checklist.map((c, i) => (
                <div key={i} className="flex items-center gap-2">
                  {c.done ? <CheckCircle size={12} className="text-accent flex-shrink-0" /> : <XCircle size={12} className="text-destructive flex-shrink-0" />}
                  <span className={`text-xs font-mono ${c.done ? "text-foreground" : "text-muted-foreground"}`}>{c.item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Evidence */}
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3 flex items-center gap-2">
              <FileText size={14} className="text-primary" />
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">Trainee Submissions</h3>
            </div>
            <div className="p-4 space-y-4">
              {selected.evidence.map((e, i) => (
                <div key={i}>
                  <p className="text-muted-foreground text-xs font-mono uppercase tracking-widest mb-1.5">{e.label}</p>
                  {e.type === "code" ? (
                    <pre className="bg-secondary border border-border p-3 text-xs font-mono text-accent overflow-x-auto leading-relaxed">{e.value}</pre>
                  ) : (
                    <p className="text-foreground text-sm font-mono leading-relaxed border border-border bg-secondary p-3">{e.value}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Rubric scoring */}
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3 flex items-center justify-between">
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">Rubric Scoring</h3>
              <span className="text-primary font-mono text-sm">{totalScore} / {maxTotal} pts</span>
            </div>
            <div className="p-4 space-y-3">
              {rubric.map((r) => (
                <div key={r.category} className="flex items-center gap-4">
                  <span className="text-sm font-mono text-foreground flex-1">{r.category}</span>
                  <span className="text-muted-foreground text-xs font-mono">/{r.maxPts}</span>
                  <input
                    type="number"
                    min={0}
                    max={r.maxPts}
                    value={scores[r.category] ?? ""}
                    onChange={(e) => setScores({ ...scores, [r.category]: Math.min(r.maxPts, Math.max(0, Number(e.target.value))) })}
                    placeholder="0"
                    className="w-16 bg-secondary border border-border text-foreground text-sm font-mono px-2 py-1 text-center outline-none focus:border-primary/50 transition-colors"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Feedback */}
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3 flex items-center gap-2">
              <MessageSquare size={14} className="text-primary" />
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">Mentor Feedback</h3>
            </div>
            <div className="p-4 space-y-3">
              {[
                { key: "well", label: "What You Did Well" },
                { key: "missing", label: "What Is Missing" },
                { key: "correct", label: "What to Correct" },
                { key: "next", label: "What to Practice Next" },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label className="block text-xs font-mono text-muted-foreground mb-1 uppercase tracking-widest">{label}</label>
                  <textarea
                    rows={2}
                    value={feedback[key as keyof typeof feedback]}
                    onChange={(e) => setFeedback({ ...feedback, [key]: e.target.value })}
                    className="w-full bg-secondary border border-border text-foreground text-sm font-mono p-2 outline-none focus:border-primary/50 transition-colors resize-none placeholder:text-muted-foreground"
                    placeholder={`Enter ${label.toLowerCase()}...`}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Decision */}
          <div className="bg-card border border-border p-4">
            <p className="text-muted-foreground text-xs font-mono uppercase tracking-widest mb-3">Final Decision</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDecision("approve")}
                className={`flex-1 py-2.5 font-mono text-sm border transition-colors flex items-center justify-center gap-2 ${decision === "approve" ? "bg-accent text-accent-foreground border-accent" : "border-accent/30 text-accent hover:bg-accent/10"}`}
              >
                <CheckCircle size={14} /> APPROVE
              </button>
              <button
                onClick={() => setDecision("return")}
                className={`flex-1 py-2.5 font-mono text-sm border transition-colors flex items-center justify-center gap-2 ${decision === "return" ? "bg-amber-500 text-black border-amber-500" : "border-amber-700/40 text-amber-400 hover:bg-amber-900/20"}`}
              >
                <Clock size={14} /> RETURN FOR REVISION
              </button>
              <button
                onClick={() => setDecision("fail")}
                className={`flex-1 py-2.5 font-mono text-sm border transition-colors flex items-center justify-center gap-2 ${decision === "fail" ? "bg-destructive text-white border-destructive" : "border-destructive/30 text-destructive hover:bg-destructive/10"}`}
              >
                <XCircle size={14} /> FAIL
              </button>
            </div>
            {decision && (
              <button className="mt-3 w-full bg-primary text-primary-foreground font-mono text-sm py-2.5 hover:bg-primary/80 transition-colors">
                SUBMIT REVIEW
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
