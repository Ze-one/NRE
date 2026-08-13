import { useState } from "react";
import { Award, CheckCircle, ChevronDown, ChevronRight, Clock, Lock, Target, Zap } from "lucide-react";

const requirements = [
  { category: "Design", items: ["VLSM addressing plan completed", "VLAN segmentation defined", "Topology diagram submitted"] },
  { category: "Implementation", items: ["Inter-VLAN routing configured", "OSPF deployed across all sites", "DHCP relay operational", "NAT configured for internet"] },
  { category: "Security", items: ["ACLs protecting server zone", "SSH hardening on all devices", "DHCP Snooping enabled", "Layer 2 security configured"] },
  { category: "Documentation", items: ["IP addressing table complete", "VLAN table complete", "Incident report format used", "Risk notes included"] },
];

const defenseQuestions = [
  "Why did you choose this specific IP addressing plan over alternatives?",
  "Why did you separate Finance from Admin in separate VLANs rather than using ACLs?",
  "How does your ACL design protect the server zone from unauthorized access?",
  "What happens to branch connectivity if the HQ-BRANCH link fails?",
  "Walk me through how you would troubleshoot a DHCP failure for a new VLAN.",
  "What would you communicate to senior management about the security posture?",
  "How would you scale this design if two new branch offices were added?",
];

const scenario = {
  title: "Multi-Site Enterprise Network Capstone",
  sites: ["HQ", "Branch-01", "Branch-02", "Data Center"],
  services: ["OSPF routing", "VLAN segmentation", "DHCP relay", "NAT", "ACLs", "SSH", "Guest WiFi", "IP Phones"],
  address: "172.16.0.0/16",
  deadline: "2026-07-01",
};

export function CapstoneCenter() {
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["Design"]));
  const [completed, setCompleted] = useState<Set<string>>(new Set(["VLSM addressing plan completed", "VLAN segmentation defined"]));
  const [activeQ, setActiveQ] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  function toggleExpand(cat: string) {
    const next = new Set(expanded);
    if (next.has(cat)) next.delete(cat);
    else next.add(cat);
    setExpanded(next);
  }

  function toggleComplete(item: string) {
    const next = new Set(completed);
    if (next.has(item)) next.delete(item);
    else next.add(item);
    setCompleted(next);
  }

  const totalItems = requirements.reduce((s, r) => s + r.items.length, 0);
  const doneItems = requirements.reduce((s, r) => s + r.items.filter(i => completed.has(i)).length, 0);
  const pct = Math.round((doneItems / totalItems) * 100);

  return (
    <div className="p-6 space-y-5">
      <div className="border-b border-border pb-4">
        <p className="text-muted-foreground text-xs font-mono tracking-widest uppercase">EDMAPRA NRE // CAPSTONE CENTER</p>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.75rem", letterSpacing: "0.04em" }} className="text-foreground mt-1">
          Capstone &amp; Defense Center
        </h1>
        <p className="text-muted-foreground text-sm font-mono mt-0.5">Final integrated competence assessment — Track D: Enterprise Design</p>
      </div>

      {/* Scenario card */}
      <div className="bg-card border border-primary/20 p-5 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-primary" />
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Award size={16} className="text-primary" />
              <span className="text-primary text-xs font-mono uppercase tracking-widest">Level 5 Capstone</span>
            </div>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.3rem" }} className="text-foreground">{scenario.title}</h2>
            <p className="text-muted-foreground text-xs font-mono mt-1">Address Space: <span className="text-primary">{scenario.address}</span> &nbsp;·&nbsp; Deadline: <span className="text-amber-400">{scenario.deadline}</span></p>
          </div>
          <div className="text-right">
            <p className="text-muted-foreground text-xs font-mono">Capstone Progress</p>
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "2rem", lineHeight: 1 }} className="text-primary">{pct}%</p>
          </div>
        </div>
        <div className="mt-4">
          <div className="w-full h-1.5 bg-secondary">
            <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
          {scenario.sites.map(s => (
            <div key={s} className="bg-secondary border border-border px-3 py-2 text-center">
              <p className="text-primary text-xs font-mono">{s}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {scenario.services.map(s => <span key={s} className="text-xs font-mono px-2 py-0.5 bg-secondary border border-border text-muted-foreground">{s}</span>)}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Requirements checklist */}
        <div className="bg-card border border-border">
          <div className="border-b border-border px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target size={14} className="text-primary" />
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">Capstone Requirements</h2>
            </div>
            <span className="text-primary text-xs font-mono">{doneItems}/{totalItems}</span>
          </div>
          <div className="divide-y divide-border">
            {requirements.map((req) => {
              const catDone = req.items.filter(i => completed.has(i)).length;
              const isExpanded = expanded.has(req.category);
              return (
                <div key={req.category}>
                  <button onClick={() => toggleExpand(req.category)} className="w-full flex items-center justify-between px-4 py-3 hover:bg-secondary/40 transition-colors text-left">
                    <div className="flex items-center gap-3">
                      {isExpanded ? <ChevronDown size={12} className="text-muted-foreground" /> : <ChevronRight size={12} className="text-muted-foreground" />}
                      <span style={{ fontFamily: "var(--font-display)", fontWeight: 600 }} className="text-foreground text-sm">{req.category}</span>
                    </div>
                    <span className={`text-xs font-mono ${catDone === req.items.length ? "text-accent" : "text-muted-foreground"}`}>{catDone}/{req.items.length}</span>
                  </button>
                  {isExpanded && (
                    <div className="px-4 pb-3 space-y-2">
                      {req.items.map((item) => (
                        <button key={item} onClick={() => toggleComplete(item)} className="w-full flex items-center gap-3 text-left hover:bg-secondary/30 py-1 rounded transition-colors">
                          <div className={`w-4 h-4 border flex items-center justify-center flex-shrink-0 ${completed.has(item) ? "border-accent bg-accent/10" : "border-border"}`}>
                            {completed.has(item) && <CheckCircle size={10} className="text-accent" />}
                          </div>
                          <span className={`text-sm font-mono ${completed.has(item) ? "text-foreground" : "text-muted-foreground"}`}>{item}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Defense Questions */}
        <div className="bg-card border border-border">
          <div className="border-b border-border px-4 py-3 flex items-center gap-2">
            <Zap size={14} className="text-amber-400" />
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">Defense Questions</h2>
            <span className="text-muted-foreground text-xs font-mono ml-auto">Prepare written responses</span>
          </div>
          <div className="divide-y divide-border">
            {defenseQuestions.map((q, i) => (
              <div key={i}>
                <button onClick={() => setActiveQ(activeQ === i ? null : i)} className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-secondary/40 transition-colors">
                  <span className="text-primary text-xs font-mono flex-shrink-0 mt-0.5">Q{i + 1}</span>
                  <span className="text-foreground text-sm font-mono flex-1 leading-snug">{q}</span>
                  {answers[i] ? <CheckCircle size={12} className="text-accent flex-shrink-0 mt-0.5" /> : <div className="w-3 h-3 border border-border flex-shrink-0 mt-0.5" />}
                </button>
                {activeQ === i && (
                  <div className="px-4 pb-3">
                    <textarea
                      rows={4}
                      value={answers[i] || ""}
                      onChange={e => setAnswers({ ...answers, [i]: e.target.value })}
                      placeholder="Prepare your defense response..."
                      className="w-full bg-secondary border border-border text-foreground text-sm font-mono p-3 outline-none focus:border-primary/50 transition-colors placeholder:text-muted-foreground resize-none"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Submit section */}
      <div className={`border p-5 ${pct >= 80 ? "border-accent/40 bg-accent/5" : "border-border bg-card"}`}>
        <div className="flex items-center justify-between">
          <div>
            <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }} className="text-foreground">Submit Capstone for Defense</h3>
            <p className="text-muted-foreground text-xs font-mono mt-0.5">
              {pct >= 80 ? "You have completed enough requirements to request a defense session." : `Complete at least 80% of requirements to unlock defense submission. (Currently ${pct}%)`}
            </p>
          </div>
          <button disabled={pct < 80} className={`flex items-center gap-2 font-mono text-sm px-6 py-2.5 transition-colors ${pct >= 80 ? "bg-primary text-primary-foreground hover:bg-primary/80" : "bg-secondary text-muted-foreground cursor-not-allowed"}`}>
            {pct < 80 ? <Lock size={14} /> : <Award size={14} />}
            REQUEST DEFENSE SESSION
          </button>
        </div>
      </div>
    </div>
  );
}
