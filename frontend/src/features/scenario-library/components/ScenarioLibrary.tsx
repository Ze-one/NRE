import { useState } from "react";
import { Clock, Filter, Search, Shield, Terminal, Wifi, Zap, BookOpen, Server, ChevronRight, Lock, Activity } from "lucide-react";

const scenarios = [
  { id: 1, title: "VLAN Trunk Failure at Branch Office", track: "Routing & Switching", difficulty: "Intermediate", time: 45, skills: ["VLANs", "Trunking", "Troubleshooting"], type: "Break-Fix", attempts: 3, evidence: true, mentor: true, status: "in-progress" },
  { id: 2, title: "Finance VLAN Cannot Reach Server", track: "Routing & Switching", difficulty: "Intermediate", time: 40, skills: ["VLAN", "Gateway", "ACL"], type: "Break-Fix", attempts: 3, evidence: true, mentor: true, status: "assigned" },
  { id: 3, title: "DHCP Relay Failure After Network Expansion", track: "Routing & Switching", difficulty: "Intermediate", time: 45, skills: ["DHCP Relay", "VLAN", "Routing"], type: "Break-Fix", attempts: 2, evidence: true, mentor: false, status: "not-started" },
  { id: 4, title: "OSPF Neighbor Down Between HQ and Branch", track: "Routing & Switching", difficulty: "Advanced", time: 60, skills: ["OSPF", "Routing", "Verification"], type: "Break-Fix", attempts: 3, evidence: true, mentor: true, status: "assigned" },
  { id: 5, title: "ACL Blocks Legitimate Application Traffic", track: "Security & Hardening", difficulty: "Advanced", time: 55, skills: ["ACLs", "Filtering", "Troubleshooting"], type: "Security", attempts: 2, evidence: true, mentor: true, status: "not-started" },
  { id: 6, title: "NAT Failure Prevents Internet Access", track: "Routing & Switching", difficulty: "Intermediate", time: 35, skills: ["NAT", "PAT", "Routing"], type: "Break-Fix", attempts: 3, evidence: true, mentor: false, status: "passed" },
  { id: 7, title: "Rogue DHCP Incident in Training LAN", track: "Security & Hardening", difficulty: "Advanced", time: 50, skills: ["DHCP Snooping", "Layer 2 Security"], type: "Incident", attempts: 2, evidence: true, mentor: true, status: "not-started" },
  { id: 8, title: "SSH Hardening Audit on Network Devices", track: "Security & Hardening", difficulty: "Intermediate", time: 40, skills: ["SSH", "AAA", "Hardening"], type: "Security", attempts: 3, evidence: true, mentor: false, status: "passed" },
  { id: 9, title: "DNS Works by IP but Not by Name", track: "Troubleshooting & Ops", difficulty: "Beginner", time: 30, skills: ["DNS", "DHCP", "Troubleshooting"], type: "Break-Fix", attempts: 3, evidence: false, mentor: false, status: "not-started" },
  { id: 10, title: "Multi-Site Incident Response Scenario", track: "Enterprise Capstone", difficulty: "Expert", time: 120, skills: ["OSPF", "VLANs", "ACLs", "NAT", "Documentation"], type: "Capstone", attempts: 1, evidence: true, mentor: true, status: "locked" },
];

const tracks = ["All Tracks", "Routing & Switching", "Security & Hardening", "Troubleshooting & Ops", "Enterprise Capstone"];
const types = ["All Types", "Break-Fix", "Security", "Incident", "Capstone"];

const diffColor: Record<string, string> = {
  Beginner: "text-green-400 border-green-700/40 bg-green-900/20",
  Intermediate: "text-amber-400 border-amber-700/40 bg-amber-900/20",
  Advanced: "text-orange-400 border-orange-700/40 bg-orange-900/20",
  Expert: "text-red-400 border-red-700/40 bg-red-900/20",
};

const statusColor: Record<string, string> = {
  "in-progress": "text-primary border-primary/30 bg-primary/10",
  assigned: "text-amber-400 border-amber-700/40 bg-amber-900/10",
  "not-started": "text-muted-foreground border-border bg-transparent",
  passed: "text-accent border-accent/30 bg-accent/10",
  locked: "text-muted-foreground border-border bg-secondary/50",
};

const statusLabel: Record<string, string> = {
  "in-progress": "IN PROGRESS",
  assigned: "ASSIGNED",
  "not-started": "NOT STARTED",
  passed: "PASSED",
  locked: "LOCKED",
};

const typeIcon: Record<string, typeof Wifi> = {
  "Break-Fix": Activity,
  Security: Shield,
  Incident: Zap,
  Capstone: BookOpen,
};

export function ScenarioLibrary() {
  const [search, setSearch] = useState("");
  const [activeTrack, setActiveTrack] = useState("All Tracks");
  const [activeType, setActiveType] = useState("All Types");

  const filtered = scenarios.filter((s) => {
    const matchSearch = s.title.toLowerCase().includes(search.toLowerCase()) || s.skills.some(k => k.toLowerCase().includes(search.toLowerCase()));
    const matchTrack = activeTrack === "All Tracks" || s.track === activeTrack;
    const matchType = activeType === "All Types" || s.type === activeType;
    return matchSearch && matchTrack && matchType;
  });

  return (
    <div className="p-6 space-y-5">
      <div className="border-b border-border pb-4">
        <p className="text-muted-foreground text-xs font-mono tracking-widest uppercase">EDMAPRA NRE // SCENARIO LIBRARY</p>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.75rem", letterSpacing: "0.04em" }} className="text-foreground mt-1">
          Scenario Library
        </h1>
        <p className="text-muted-foreground text-sm font-mono mt-0.5">{scenarios.length} proprietary scenarios across 4 readiness tracks</p>
      </div>

      {/* Search + filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search scenarios or skills..."
            className="w-full bg-secondary border border-border text-foreground text-sm font-mono pl-9 pr-4 py-2 outline-none focus:border-primary/50 transition-colors placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {types.map((t) => (
            <button key={t} onClick={() => setActiveType(t)} className={`text-xs font-mono px-3 py-2 border transition-colors ${activeType === t ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Track filters */}
      <div className="flex gap-2 flex-wrap">
        {tracks.map((t) => (
          <button key={t} onClick={() => setActiveTrack(t)} className={`text-xs font-mono px-3 py-1.5 transition-colors ${activeTrack === t ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Results count */}
      <p className="text-muted-foreground text-xs font-mono">{filtered.length} scenarios found</p>

      {/* Scenario cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {filtered.map((s) => {
          const TypeIcon = typeIcon[s.type] || Terminal;
          return (
            <div key={s.id} className={`bg-card border border-border hover:border-primary/30 transition-all group relative overflow-hidden ${s.status === "locked" ? "opacity-60" : ""}`}>
              {/* Top accent bar */}
              <div className={`absolute top-0 left-0 right-0 h-px ${s.status === "passed" ? "bg-accent" : s.status === "in-progress" ? "bg-primary" : "bg-transparent group-hover:bg-primary/30 transition-colors"}`} />

              <div className="p-4">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-8 h-8 bg-secondary border border-border flex items-center justify-center flex-shrink-0">
                      <TypeIcon size={14} className="text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-foreground font-mono text-sm leading-snug group-hover:text-primary transition-colors">{s.title}</p>
                      <p className="text-muted-foreground text-xs font-mono mt-0.5">{s.track}</p>
                    </div>
                  </div>
                  {s.status === "locked" ? (
                    <Lock size={14} className="text-muted-foreground flex-shrink-0 mt-1" />
                  ) : (
                    <span className={`text-xs font-mono px-2 py-0.5 border flex-shrink-0 ${statusColor[s.status]}`}>{statusLabel[s.status]}</span>
                  )}
                </div>

                {/* Skills */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {s.skills.map((skill) => (
                    <span key={skill} className="text-xs font-mono px-2 py-0.5 bg-secondary border border-border text-muted-foreground">{skill}</span>
                  ))}
                </div>

                {/* Meta */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className={`text-xs font-mono px-2 py-0.5 border ${diffColor[s.difficulty]}`}>{s.difficulty}</span>
                    <span className="text-muted-foreground text-xs font-mono flex items-center gap-1"><Clock size={10} />{s.time} min</span>
                    <span className="text-muted-foreground text-xs font-mono">{s.attempts}x attempts</span>
                  </div>
                  {s.status !== "locked" && (
                    <button className="text-xs font-mono text-primary flex items-center gap-1 hover:text-accent transition-colors opacity-0 group-hover:opacity-100">
                      {s.status === "in-progress" ? "CONTINUE" : s.status === "passed" ? "REVIEW" : "START"} <ChevronRight size={10} />
                    </button>
                  )}
                </div>

                {/* Evidence/Mentor indicators */}
                <div className="flex items-center gap-3 mt-2 pt-2 border-t border-border">
                  {s.evidence && <span className="text-xs font-mono text-muted-foreground flex items-center gap-1"><Server size={9} /> Evidence Required</span>}
                  {s.mentor && <span className="text-xs font-mono text-muted-foreground flex items-center gap-1"><Shield size={9} /> Mentor Review</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
