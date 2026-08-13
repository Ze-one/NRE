import { useState } from "react";
import { Plus, Save, Eye, CheckCircle } from "lucide-react";

const tracks = ["Routing & Switching", "Security & Hardening", "Troubleshooting & Ops", "Enterprise Capstone"];
const difficulties = ["Beginner", "Intermediate", "Advanced", "Expert"];
const envTypes = ["Packet Tracer PKA", "Packet Tracer PKT", "EVE-NG Lab", "GNS3 Lab", "Simulated CLI", "Command Output Analysis", "Browser-Based Lab", "Hybrid Manual Review"];
const statuses = ["Draft", "Internal Review", "Pilot", "Published", "Archived"];

const existingScenarios = [
  { id: "S-001", title: "VLAN Trunk Failure at Branch Office", track: "Routing & Switching", diff: "Intermediate", status: "Published" },
  { id: "S-002", title: "Finance VLAN Cannot Reach Server", track: "Routing & Switching", diff: "Intermediate", status: "Published" },
  { id: "S-003", title: "SSH Hardening Audit", track: "Security & Hardening", diff: "Intermediate", status: "Published" },
  { id: "S-004", title: "OSPF Neighbor Down", track: "Routing & Switching", diff: "Advanced", status: "Published" },
  { id: "S-005", title: "Multi-Site Capstone", track: "Enterprise Capstone", diff: "Expert", status: "Draft" },
];

const statusColor: Record<string, string> = {
  Draft: "text-muted-foreground border-border",
  "Internal Review": "text-amber-400 border-amber-700/40",
  Pilot: "text-purple-400 border-purple-700/40",
  Published: "text-accent border-accent/30",
  Archived: "text-muted-foreground border-border",
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-mono text-muted-foreground mb-1 uppercase tracking-widest">{label}</label>
      {children}
    </div>
  );
}

const inputCls = "w-full bg-secondary border border-border text-foreground text-sm font-mono px-3 py-2 outline-none focus:border-primary/50 transition-colors placeholder:text-muted-foreground";
const selectCls = inputCls + " cursor-pointer";
const textareaCls = "w-full bg-secondary border border-border text-foreground text-sm font-mono px-3 py-2 outline-none focus:border-primary/50 transition-colors placeholder:text-muted-foreground resize-none";

export function AdminScenarioBuilder() {
  const [activeTab, setActiveTab] = useState<"list" | "build">("list");
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    title: "",
    track: tracks[0],
    difficulty: difficulties[1],
    time: "45",
    envType: envTypes[0],
    status: statuses[0],
    businessScene: "",
    techBackground: "",
    topologyDesc: "",
    tasks: "",
    successCriteria: "",
    evidenceRequired: "",
    rubricNotes: "",
    mentorNotes: "",
    reflectionQuestions: "",
  });

  function update(key: string, value: string) {
    setForm(f => ({ ...f, [key]: value }));
    setSaved(false);
  }

  return (
    <div className="p-6 space-y-5">
      <div className="border-b border-border pb-4">
        <p className="text-muted-foreground text-xs font-mono tracking-widest uppercase">EDMAPRA NRE // ADMINISTRATION</p>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.75rem", letterSpacing: "0.04em" }} className="text-foreground mt-1">
          Scenario Builder
        </h1>
        <p className="text-muted-foreground text-sm font-mono mt-0.5">ETS.NTECH proprietary content management — {existingScenarios.length} scenarios in library</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border">
        {(["list", "build"] as const).map((t) => (
          <button key={t} onClick={() => setActiveTab(t)} className={`px-4 py-2 font-mono text-xs uppercase tracking-widest transition-colors border-b-2 -mb-px ${activeTab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            {t === "list" ? "Scenario Library" : "Build New Scenario"}
          </button>
        ))}
      </div>

      {activeTab === "list" ? (
        <div className="bg-card border border-border">
          <div className="border-b border-border px-4 py-3 flex items-center justify-between">
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">All Scenarios</h2>
            <button onClick={() => setActiveTab("build")} className="flex items-center gap-1.5 text-xs font-mono text-primary border border-primary/30 px-3 py-1.5 hover:bg-primary/10 transition-colors">
              <Plus size={12} /> New Scenario
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full font-mono text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["ID", "Title", "Track", "Difficulty", "Status", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 text-xs text-muted-foreground uppercase tracking-widest font-normal">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {existingScenarios.map((s) => (
                  <tr key={s.id} className="hover:bg-secondary/40 transition-colors">
                    <td className="px-4 py-3 text-muted-foreground text-xs">{s.id}</td>
                    <td className="px-4 py-3 text-foreground">{s.title}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{s.track}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{s.diff}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-mono px-2 py-0.5 border ${statusColor[s.status]}`}>{s.status.toUpperCase()}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button className="text-xs font-mono text-primary hover:text-accent transition-colors">Edit</button>
                        <button className="text-xs font-mono text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"><Eye size={10} /> Preview</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Core fields */}
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3">
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">Core Information</h2>
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Scenario Title">
                <input value={form.title} onChange={e => update("title", e.target.value)} placeholder="e.g. OSPF Neighbor Down Between HQ and Branch" className={inputCls} />
              </Field>
              <Field label="Track">
                <select value={form.track} onChange={e => update("track", e.target.value)} className={selectCls}>
                  {tracks.map(t => <option key={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Difficulty">
                <select value={form.difficulty} onChange={e => update("difficulty", e.target.value)} className={selectCls}>
                  {difficulties.map(d => <option key={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Estimated Time (minutes)">
                <input type="number" value={form.time} onChange={e => update("time", e.target.value)} className={inputCls} />
              </Field>
              <Field label="Environment Type">
                <select value={form.envType} onChange={e => update("envType", e.target.value)} className={selectCls}>
                  {envTypes.map(e => <option key={e}>{e}</option>)}
                </select>
              </Field>
              <Field label="Publication Status">
                <select value={form.status} onChange={e => update("status", e.target.value)} className={selectCls}>
                  {statuses.map(s => <option key={s}>{s}</option>)}
                </select>
              </Field>
            </div>
          </div>

          {/* Scenario content */}
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3">
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">Scenario Content</h2>
            </div>
            <div className="p-4 grid grid-cols-1 gap-4">
              <Field label="Business Scene / Incident Brief">
                <textarea rows={4} value={form.businessScene} onChange={e => update("businessScene", e.target.value)} placeholder="Describe the real-world situation the trainee is walking into..." className={textareaCls} />
              </Field>
              <Field label="Technical Background">
                <textarea rows={3} value={form.techBackground} onChange={e => update("techBackground", e.target.value)} placeholder="Network environment, recent changes, constraints..." className={textareaCls} />
              </Field>
              <Field label="Topology Description">
                <textarea rows={3} value={form.topologyDesc} onChange={e => update("topologyDesc", e.target.value)} placeholder="Describe the network topology — sites, devices, VLANs, links..." className={textareaCls} />
              </Field>
            </div>
          </div>

          {/* Tasks & criteria */}
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3">
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">Tasks &amp; Assessment</h2>
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Tasks (one per line)">
                <textarea rows={5} value={form.tasks} onChange={e => update("tasks", e.target.value)} placeholder={"1. Identify the root cause\n2. Apply the fix\n3. Verify service recovery\n4. Document the incident"} className={textareaCls} />
              </Field>
              <Field label="Success Criteria (one per line)">
                <textarea rows={5} value={form.successCriteria} onChange={e => update("successCriteria", e.target.value)} placeholder={"OSPF neighbor in FULL state\nBranch routes visible in routing table\nSuccessful ping to HQ server"} className={textareaCls} />
              </Field>
              <Field label="Evidence Required">
                <textarea rows={3} value={form.evidenceRequired} onChange={e => update("evidenceRequired", e.target.value)} placeholder={"PKT file\nTopology screenshot\nshow ip ospf neighbor output\nIncident report"} className={textareaCls} />
              </Field>
              <Field label="Reflection Questions">
                <textarea rows={3} value={form.reflectionQuestions} onChange={e => update("reflectionQuestions", e.target.value)} placeholder={"Why did OSPF neighbor relationship fail to form?\nWhat would happen if you added a wrong wildcard mask?"} className={textareaCls} />
              </Field>
              <Field label="Rubric Notes">
                <textarea rows={3} value={form.rubricNotes} onChange={e => update("rubricNotes", e.target.value)} placeholder="Configuration: 20pts, Troubleshooting Logic: 20pts..." className={textareaCls} />
              </Field>
              <Field label="Mentor Guide Notes (internal)">
                <textarea rows={3} value={form.mentorNotes} onChange={e => update("mentorNotes", e.target.value)} placeholder="What to look for in submissions. Common mistakes to catch..." className={textareaCls} />
              </Field>
            </div>
          </div>

          {/* Save */}
          <div className="flex gap-3">
            <button
              onClick={() => setSaved(true)}
              className="flex items-center gap-2 bg-primary text-primary-foreground font-mono text-sm px-6 py-2.5 hover:bg-primary/80 transition-colors"
            >
              {saved ? <CheckCircle size={14} /> : <Save size={14} />}
              {saved ? "SAVED" : "SAVE SCENARIO"}
            </button>
            <button className="flex items-center gap-2 border border-border text-muted-foreground font-mono text-sm px-4 py-2.5 hover:border-primary/30 hover:text-foreground transition-colors">
              <Eye size={14} /> PREVIEW
            </button>
            <button className="border border-accent/30 text-accent font-mono text-sm px-4 py-2.5 hover:bg-accent/10 transition-colors ml-auto">
              PUBLISH
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
