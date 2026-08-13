import { Activity, AlertTriangle, BookOpen, CheckCircle, ChevronRight, Clock, FileText, Shield, Target, TrendingUp, Zap } from "lucide-react";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";

const radarData = [
  { skill: "Config Accuracy", score: 82 },
  { skill: "Troubleshooting", score: 61 },
  { skill: "Design Thinking", score: 74 },
  { skill: "Security Awareness", score: 69 },
  { skill: "Documentation", score: 88 },
  { skill: "Ops Discipline", score: 76 },
];

const progressData = [
  { week: "W1", readiness: 42 },
  { week: "W2", readiness: 51 },
  { week: "W3", readiness: 58 },
  { week: "W4", readiness: 63 },
  { week: "W5", readiness: 68 },
  { week: "W6", readiness: 68 },
];

const scenarios = [
  { id: 1, title: "VLAN Trunk Failure at Branch Office", difficulty: "Intermediate", time: "45 min", status: "in-progress", progress: 60 },
  { id: 2, title: "DHCP Relay Failure in Finance VLAN", difficulty: "Intermediate", time: "40 min", status: "assigned", progress: 0 },
  { id: 3, title: "OSPF Neighbor Down Between HQ and Branch", difficulty: "Advanced", time: "60 min", status: "assigned", progress: 0 },
];

const weakAreas = [
  { area: "ACL Reasoning", severity: "high" },
  { area: "OSPF Verification Steps", severity: "high" },
  { area: "Documentation Detail", severity: "medium" },
  { area: "Root Cause Analysis", severity: "medium" },
];

const recentActivity = [
  { action: "Submitted evidence", scenario: "NAT Failure Scenario", time: "2h ago", icon: FileText },
  { action: "Mentor feedback received", scenario: "SSH Hardening Lab", time: "1d ago", icon: CheckCircle },
  { action: "Started attempt", scenario: "VLAN Trunk Failure", time: "2d ago", icon: Activity },
];

function StatCard({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <div className="bg-card border border-border p-4 relative overflow-hidden">
      <div className={`absolute top-0 left-0 w-1 h-full ${color}`} />
      <div className="pl-3">
        <p className="text-muted-foreground text-xs tracking-widest uppercase font-mono">{label}</p>
        <p className="text-foreground mt-1" style={{ fontFamily: "var(--font-display)", fontSize: "1.75rem", fontWeight: 700, lineHeight: 1 }}>{value}</p>
        <p className="text-muted-foreground text-xs mt-1 font-mono">{sub}</p>
      </div>
    </div>
  );
}

function DifficultyBadge({ level }: { level: string }) {
  const map: Record<string, string> = {
    Intermediate: "bg-amber-900/30 text-amber-400 border-amber-700/40",
    Advanced: "bg-red-900/30 text-red-400 border-red-700/40",
    Beginner: "bg-green-900/30 text-green-400 border-green-700/40",
  };
  return (
    <span className={`text-xs font-mono px-2 py-0.5 border ${map[level] || map.Intermediate}`}>{level}</span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    "in-progress": "bg-primary/10 text-primary border-primary/30",
    assigned: "bg-secondary text-muted-foreground border-border",
    submitted: "bg-accent/10 text-accent border-accent/30",
    passed: "bg-green-900/30 text-green-400 border-green-700/40",
  };
  const labels: Record<string, string> = {
    "in-progress": "IN PROGRESS",
    assigned: "ASSIGNED",
    submitted: "SUBMITTED",
    passed: "PASSED",
  };
  return (
    <span className={`text-xs font-mono px-2 py-0.5 border ${map[status] || map.assigned}`}>{labels[status] || status.toUpperCase()}</span>
  );
}

export function TraineeDashboard() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="border-b border-border pb-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-muted-foreground text-xs font-mono tracking-widest uppercase">EDMAPRA NRE // TRAINEE PORTAL</p>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.75rem", letterSpacing: "0.04em" }} className="text-foreground mt-1">
              Welcome back, <span className="text-primary">Jean Marc</span>
            </h1>
            <p className="text-muted-foreground text-sm font-mono mt-0.5">Track: Enterprise Routing &amp; Switching &nbsp;·&nbsp; Level: Network Troubleshooter</p>
          </div>
          <div className="text-right">
            <p className="text-muted-foreground text-xs font-mono uppercase tracking-widest">Session</p>
            <p className="text-primary font-mono text-sm mt-0.5">2026-06-17 // 09:42 UTC</p>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Overall Readiness" value="68%" sub="Developing Troubleshooter" color="bg-primary" />
        <StatCard label="Scenarios Assigned" value="3" sub="2 pending start" color="bg-amber-500" />
        <StatCard label="Labs Completed" value="7" sub="of 15 in track" color="bg-accent" />
        <StatCard label="Pending Feedback" value="1" sub="SSH Hardening Lab" color="bg-purple-500" />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Assigned Scenarios */}
        <div className="lg:col-span-2 bg-card border border-border">
          <div className="border-b border-border px-4 py-3 flex items-center justify-between">
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-foreground text-sm uppercase tracking-widest">Assigned Scenarios</h2>
            <button className="text-primary text-xs font-mono hover:text-accent transition-colors flex items-center gap-1">
              View All <ChevronRight size={12} />
            </button>
          </div>
          <div className="divide-y divide-border">
            {scenarios.map((s) => (
              <div key={s.id} className="px-4 py-3 flex items-center gap-4 hover:bg-secondary/50 transition-colors group">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <StatusBadge status={s.status} />
                    <DifficultyBadge level={s.difficulty} />
                  </div>
                  <p className="text-foreground text-sm font-mono truncate">{s.title}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-muted-foreground text-xs font-mono flex items-center gap-1"><Clock size={10} />{s.time}</span>
                    {s.progress > 0 && (
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1 bg-secondary overflow-hidden">
                          <div className="h-full bg-primary" style={{ width: `${s.progress}%` }} />
                        </div>
                        <span className="text-xs font-mono text-muted-foreground">{s.progress}%</span>
                      </div>
                    )}
                  </div>
                </div>
                <button className="text-primary text-xs font-mono border border-primary/30 px-3 py-1.5 hover:bg-primary hover:text-primary-foreground transition-colors opacity-0 group-hover:opacity-100">
                  {s.status === "in-progress" ? "CONTINUE" : "START"}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Weak Areas */}
        <div className="bg-card border border-border">
          <div className="border-b border-border px-4 py-3 flex items-center gap-2">
            <AlertTriangle size={14} className="text-amber-400" />
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-foreground text-sm uppercase tracking-widest">Weak Areas Detected</h2>
          </div>
          <div className="p-4 space-y-2">
            {weakAreas.map((w) => (
              <div key={w.area} className="flex items-center gap-3">
                <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${w.severity === "high" ? "bg-destructive" : "bg-amber-400"}`} />
                <span className="text-sm font-mono text-foreground flex-1">{w.area}</span>
                <span className={`text-xs font-mono ${w.severity === "high" ? "text-destructive" : "text-amber-400"}`}>{w.severity.toUpperCase()}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-border px-4 py-3">
            <p className="text-muted-foreground text-xs font-mono">Mentor review recommended for HIGH severity areas</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border">
          <div className="border-b border-border px-4 py-3">
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-foreground text-sm uppercase tracking-widest">Skill Radar</h2>
          </div>
          <div className="p-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(0,200,232,0.15)" />
                <PolarAngleAxis dataKey="skill" tick={{ fill: "#5a7899", fontSize: 10, fontFamily: "JetBrains Mono" }} />
                <Radar dataKey="score" stroke="#00c8e8" fill="#00c8e8" fillOpacity={0.15} strokeWidth={1.5} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card border border-border">
          <div className="border-b border-border px-4 py-3">
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-foreground text-sm uppercase tracking-widest">Readiness Trend</h2>
          </div>
          <div className="p-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={progressData}>
                <defs>
                  <linearGradient id="readinessGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00c8e8" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#00c8e8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="week" tick={{ fill: "#5a7899", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#5a7899", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: "#0c1425", border: "1px solid rgba(0,200,232,0.2)", color: "#c8d6e8", fontFamily: "JetBrains Mono", fontSize: 11 }} />
                <Area type="monotone" dataKey="readiness" stroke="#00c8e8" strokeWidth={2} fill="url(#readinessGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-card border border-border">
        <div className="border-b border-border px-4 py-3">
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-foreground text-sm uppercase tracking-widest">Recent Activity</h2>
        </div>
        <div className="divide-y divide-border">
          {recentActivity.map((a, i) => {
            const Icon = a.icon;
            return (
              <div key={i} className="px-4 py-3 flex items-center gap-4">
                <Icon size={14} className="text-primary flex-shrink-0" />
                <div className="flex-1">
                  <span className="text-foreground text-sm font-mono">{a.action}</span>
                  <span className="text-muted-foreground text-sm font-mono"> — {a.scenario}</span>
                </div>
                <span className="text-muted-foreground text-xs font-mono">{a.time}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
