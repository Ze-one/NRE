import { useState } from "react";
import { CheckCircle, Clock, FileText, Terminal, Upload, XCircle } from "lucide-react";

const scenario = {
  id: "TS-004",
  title: "OSPF Neighbor Down Between HQ and Branch",
  track: "Routing & Switching",
  attempt: 2,
  deadline: "2026-06-19",
};

const checklist = [
  { id: "topo", label: "Topology screenshot uploaded", required: true },
  { id: "ip", label: "IP addressing table completed", required: true },
  { id: "cmds", label: "Required command outputs submitted", required: true },
  { id: "ping", label: "Successful ping screenshot uploaded", required: true },
  { id: "cause", label: "Root cause explanation written", required: true },
  { id: "report", label: "Final incident report submitted", required: true },
  { id: "video", label: "Video explanation (optional)", required: false },
];

export function EvidenceSubmission() {
  const [checked, setChecked] = useState<Set<string>>(new Set(["topo", "ip", "cmds"]));
  const [textAnswers, setTextAnswers] = useState<Record<string, string>>({});
  const [commandOutput, setCommandOutput] = useState("");
  const [dragging, setDragging] = useState(false);
  const [uploaded, setUploaded] = useState<string[]>(["topology_diagram.png", "addressing_table.xlsx"]);

  const requiredDone = checklist.filter(c => c.required && checked.has(c.id)).length;
  const requiredTotal = checklist.filter(c => c.required).length;
  const readyToSubmit = requiredDone === requiredTotal;

  function toggleCheck(id: string) {
    const next = new Set(checked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setChecked(next);
  }

  return (
    <div className="p-6 space-y-5">
      <div className="border-b border-border pb-4">
        <p className="text-muted-foreground text-xs font-mono tracking-widest uppercase">EDMAPRA NRE // EVIDENCE SUBMISSION</p>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.75rem", letterSpacing: "0.04em" }} className="text-foreground mt-1">
          Evidence Submission Center
        </h1>
        <p className="text-muted-foreground text-sm font-mono mt-0.5">{scenario.title} &nbsp;·&nbsp; Attempt {scenario.attempt} of 3</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Submission checklist */}
        <div className="space-y-4">
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3 flex items-center justify-between">
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">Submission Checklist</h2>
              <span className="text-primary font-mono text-xs">{requiredDone}/{requiredTotal}</span>
            </div>
            {/* Progress bar */}
            <div className="px-4 py-2">
              <div className="w-full h-1 bg-secondary">
                <div className="h-full bg-primary transition-all" style={{ width: `${(requiredDone / requiredTotal) * 100}%` }} />
              </div>
            </div>
            <div className="px-4 pb-4 space-y-2">
              {checklist.map((c) => (
                <button key={c.id} onClick={() => toggleCheck(c.id)} className="w-full flex items-center gap-3 hover:bg-secondary/50 rounded transition-colors py-1 text-left">
                  <div className={`w-4 h-4 border flex-shrink-0 flex items-center justify-center transition-colors ${checked.has(c.id) ? "border-accent bg-accent/10" : "border-border"}`}>
                    {checked.has(c.id) && <CheckCircle size={10} className="text-accent" />}
                  </div>
                  <span className={`text-xs font-mono ${checked.has(c.id) ? "text-foreground" : "text-muted-foreground"}`}>{c.label}</span>
                  {!c.required && <span className="text-xs font-mono text-muted-foreground ml-auto">optional</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border p-4">
            <p className="text-muted-foreground text-xs font-mono uppercase tracking-widest mb-2">Scenario Details</p>
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-muted-foreground text-xs font-mono">Track</span>
                <span className="text-foreground text-xs font-mono">{scenario.track}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground text-xs font-mono">Attempt</span>
                <span className="text-foreground text-xs font-mono">{scenario.attempt} of 3</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground text-xs font-mono">Deadline</span>
                <span className="text-amber-400 text-xs font-mono flex items-center gap-1"><Clock size={9} />{scenario.deadline}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground text-xs font-mono">Mentor Review</span>
                <span className="text-foreground text-xs font-mono">Required</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main submission area */}
        <div className="lg:col-span-2 space-y-4">
          {/* File upload */}
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3">
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">File Upload</h2>
              <p className="text-muted-foreground text-xs font-mono mt-0.5">PKA files, screenshots, diagrams, config exports</p>
            </div>
            <div className="p-4 space-y-3">
              <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); const names = Array.from(e.dataTransfer.files).map(f => f.name); setUploaded([...uploaded, ...names]); }}
                className={`border-2 border-dashed transition-colors p-8 text-center ${dragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"}`}
              >
                <Upload size={20} className="text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground text-sm font-mono">Drop files here or click to upload</p>
                <p className="text-muted-foreground text-xs font-mono mt-1">PKT, PKA, PNG, JPG, PDF, XLSX — max 50MB each</p>
              </div>
              {uploaded.length > 0 && (
                <div className="space-y-1.5">
                  {uploaded.map((f, i) => (
                    <div key={i} className="flex items-center gap-3 bg-secondary px-3 py-2 border border-border">
                      <FileText size={12} className="text-primary flex-shrink-0" />
                      <span className="text-foreground text-xs font-mono flex-1">{f}</span>
                      <CheckCircle size={12} className="text-accent" />
                      <button onClick={() => setUploaded(uploaded.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive transition-colors">
                        <XCircle size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Command output paste */}
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3 flex items-center gap-2">
              <Terminal size={14} className="text-primary" />
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">Command Output Submission</h2>
            </div>
            <div className="p-4">
              <p className="text-muted-foreground text-xs font-mono mb-2">Paste your verification command outputs below. Include the command prompt and full output.</p>
              <textarea
                rows={10}
                value={commandOutput}
                onChange={(e) => setCommandOutput(e.target.value)}
                placeholder={"HQ-R1# show ip ospf neighbor\nNeighbor ID     Pri   State ...\n\nHQ-R1# show ip route ospf\n..."}
                className="w-full bg-secondary border border-border text-accent text-xs font-mono p-3 outline-none focus:border-primary/50 transition-colors placeholder:text-muted-foreground resize-none leading-relaxed"
              />
            </div>
          </div>

          {/* Text answers */}
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3">
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">Incident Report</h2>
            </div>
            <div className="p-4 space-y-3">
              {[
                { key: "summary", label: "Problem Summary", placeholder: "Brief description of the issue and business impact..." },
                { key: "rootCause", label: "Root Cause", placeholder: "The specific technical reason the failure occurred..." },
                { key: "fix", label: "Fix Applied", placeholder: "The exact changes made to resolve the issue..." },
                { key: "prevention", label: "Prevention Recommendation", placeholder: "Process or controls to prevent recurrence..." },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="block text-xs font-mono text-muted-foreground mb-1 uppercase tracking-widest">{label}</label>
                  <textarea
                    rows={3}
                    value={textAnswers[key] || ""}
                    onChange={(e) => setTextAnswers({ ...textAnswers, [key]: e.target.value })}
                    placeholder={placeholder}
                    className="w-full bg-secondary border border-border text-foreground text-sm font-mono p-3 outline-none focus:border-primary/50 transition-colors placeholder:text-muted-foreground resize-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Submit */}
          <div className={`border p-4 transition-colors ${readyToSubmit ? "border-accent/40 bg-accent/5" : "border-border bg-card"}`}>
            {!readyToSubmit && (
              <p className="text-amber-400 text-xs font-mono mb-3 flex items-center gap-2">
                <XCircle size={12} /> Complete all required checklist items before submitting
              </p>
            )}
            <button
              disabled={!readyToSubmit}
              className={`w-full py-3 font-mono text-sm transition-colors flex items-center justify-center gap-2 ${readyToSubmit ? "bg-primary text-primary-foreground hover:bg-primary/80" : "bg-secondary text-muted-foreground cursor-not-allowed"}`}
            >
              <Upload size={14} /> SUBMIT FOR MENTOR REVIEW
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
