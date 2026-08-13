import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, LineChart, Line, CartesianGrid } from "recharts";
import { TrendingUp, TrendingDown, AlertTriangle, Award, Target, Users } from "lucide-react";

const trainees = [
  { name: "Jean Marc", track: "Enterprise R&S", level: "Troubleshooter", readiness: 68, config: 82, troubleshoot: 61, design: 74, security: 69, docs: 88, ops: 76, trend: "up" },
  { name: "Amara Diallo", track: "Security & Hardening", level: "Implementer", readiness: 54, config: 70, troubleshoot: 48, design: 55, security: 78, docs: 62, ops: 44, trend: "up" },
  { name: "Kwame Asante", track: "Enterprise R&S", level: "Ops Associate", readiness: 81, config: 88, troubleshoot: 79, design: 82, security: 74, docs: 91, ops: 85, trend: "stable" },
  { name: "Fatima Nour", track: "Troubleshooting", level: "Troubleshooter", readiness: 73, config: 77, troubleshoot: 85, design: 65, security: 71, ops: 79, docs: 70, trend: "up" },
  { name: "Olusegun Bello", track: "Enterprise Capstone", level: "Design Associate", readiness: 89, config: 92, troubleshoot: 84, design: 94, security: 88, docs: 87, ops: 90, trend: "stable" },
];

const selectedTrainee = trainees[0];

const radarData = [
  { skill: "Config", score: selectedTrainee.config },
  { skill: "Troubleshoot", score: selectedTrainee.troubleshoot },
  { skill: "Design", score: selectedTrainee.design },
  { skill: "Security", score: selectedTrainee.security },
  { skill: "Docs", score: selectedTrainee.docs },
  { skill: "Ops", score: selectedTrainee.ops },
];

const trendData = [
  { week: "W1", readiness: 42, config: 60, trouble: 38 },
  { week: "W2", readiness: 51, config: 68, trouble: 45 },
  { week: "W3", readiness: 58, config: 74, trouble: 52 },
  { week: "W4", readiness: 63, config: 79, trouble: 56 },
  { week: "W5", readiness: 68, config: 82, trouble: 61 },
];

const cohortData = [
  { name: "Config", avg: 81, low: 60, high: 92 },
  { name: "Troubleshoot", avg: 71, low: 48, high: 85 },
  { name: "Design", avg: 74, low: 55, high: 94 },
  { name: "Security", avg: 76, low: 69, high: 88 },
  { name: "Docs", avg: 79, low: 62, high: 91 },
  { name: "Ops", avg: 75, low: 44, high: 90 },
];

const weaknessPatterns = [
  { pattern: "Repeated DHCP relay misconfiguration", trainees: 3, severity: "high" },
  { pattern: "Weak ACL syntax explanation in reports", trainees: 4, severity: "high" },
  { pattern: "Incomplete verification evidence submitted", trainees: 5, severity: "medium" },
  { pattern: "Poor root cause documentation quality", trainees: 3, severity: "medium" },
  { pattern: "Good config but slow troubleshooting pace", trainees: 2, severity: "low" },
];

function ReadinessMeter({ value }: { value: number }) {
  const color = value >= 80 ? "#00e87a" : value >= 65 ? "#00c8e8" : value >= 50 ? "#f59e0b" : "#e83a3a";
  return (
    <div className="relative">
      <div className="w-full h-2 bg-secondary">
        <div className="h-full transition-all" style={{ width: `${value}%`, backgroundColor: color }} />
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-xs font-mono text-muted-foreground">0</span>
        <span className="text-xs font-mono" style={{ color }}>{value}%</span>
        <span className="text-xs font-mono text-muted-foreground">100</span>
      </div>
    </div>
  );
}

function LevelBadge({ level }: { level: string }) {
  const colors: Record<string, string> = {
    Implementer: "text-muted-foreground border-border",
    Troubleshooter: "text-amber-400 border-amber-700/40",
    "Ops Associate": "text-primary border-primary/30",
    "Design Associate": "text-purple-400 border-purple-700/40",
    "Enterprise Pro": "text-accent border-accent/30",
  };
  return <span className={`text-xs font-mono px-2 py-0.5 border ${colors[level] || colors.Implementer}`}>{level.toUpperCase()}</span>;
}

export function ReadinessIntelligence() {
  return (
    <div className="p-6 space-y-5">
      <div className="border-b border-border pb-4">
        <p className="text-muted-foreground text-xs font-mono tracking-widest uppercase">EDMAPRA NRE // READINESS INTELLIGENCE</p>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.75rem", letterSpacing: "0.04em" }} className="text-foreground mt-1">
          Readiness Intelligence Dashboard
        </h1>
        <p className="text-muted-foreground text-sm font-mono mt-0.5">Cohort: Enterprise Routing &amp; Switching &nbsp;·&nbsp; 5 active trainees</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Cohort Avg Readiness", value: "73%", icon: Target, color: "text-primary" },
          { label: "Trainees at Risk", value: "2", icon: AlertTriangle, color: "text-destructive" },
          { label: "Scenarios Passed", value: "34", icon: Award, color: "text-accent" },
          { label: "Active Trainees", value: "5", icon: Users, color: "text-purple-400" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-card border border-border p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-muted-foreground text-xs font-mono uppercase tracking-widest leading-tight">{label}</p>
              <Icon size={14} className={color} />
            </div>
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.75rem", lineHeight: 1 }} className="text-foreground">{value}</p>
          </div>
        ))}
      </div>

      {/* Trainee Roster */}
      <div className="bg-card border border-border">
        <div className="border-b border-border px-4 py-3">
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-sm uppercase tracking-widest text-foreground">Trainee Roster</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-mono">
            <thead>
              <tr className="border-b border-border">
                {["Trainee", "Track", "Level", "Readiness", "Config", "Troubleshoot", "Design", "Security", "Docs", "Trend"].map((h) => (
                  <th key={h} className="text-left px-4 py-2.5 text-xs text-muted-foreground uppercase tracking-widest font-normal">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {trainees.map((t) => (
                <tr key={t.name} className="hover:bg-secondary/40 transition-colors group">
                  <td className="px-4 py-3 text-foreground group-hover:text-primary transition-colors">{t.name}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{t.track}</td>
                  <td className="px-4 py-3"><LevelBadge level={t.level} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-secondary">
                        <div className="h-full" style={{ width: `${t.readiness}%`, backgroundColor: t.readiness >= 80 ? "#00e87a" : t.readiness >= 65 ? "#00c8e8" : "#f59e0b" }} />
                      </div>
                      <span className="text-foreground">{t.readiness}%</span>
                    </div>
                  </td>
                  {[t.config, t.troubleshoot, t.design, t.security, t.docs].map((v, i) => (
                    <td key={i} className={`px-4 py-3 ${v < 65 ? "text-destructive" : v >= 80 ? "text-accent" : "text-foreground"}`}>{v}%</td>
                  ))}
                  <td className="px-4 py-3">
                    {t.trend === "up" ? <TrendingUp size={14} className="text-accent" /> : <span className="text-muted-foreground text-xs">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Radar for selected trainee */}
        <div className="bg-card border border-border">
          <div className="border-b border-border px-4 py-3">
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-sm uppercase tracking-widest text-foreground">
              Skill Profile — <span className="text-primary">{selectedTrainee.name}</span>
            </h2>
          </div>
          <div className="p-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(0,200,232,0.12)" />
                <PolarAngleAxis dataKey="skill" tick={{ fill: "#5a7899", fontSize: 10, fontFamily: "JetBrains Mono" }} />
                <Radar dataKey="score" stroke="#00c8e8" fill="#00c8e8" fillOpacity={0.15} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cohort skill bars */}
        <div className="bg-card border border-border">
          <div className="border-b border-border px-4 py-3">
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-sm uppercase tracking-widest text-foreground">Cohort Skill Averages</h2>
          </div>
          <div className="p-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cohortData} layout="vertical">
                <XAxis type="number" domain={[0, 100]} tick={{ fill: "#5a7899", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: "#5a7899", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} width={65} />
                <Tooltip contentStyle={{ backgroundColor: "#0c1425", border: "1px solid rgba(0,200,232,0.2)", color: "#c8d6e8", fontFamily: "JetBrains Mono", fontSize: 11 }} />
                <Bar dataKey="avg" fill="#00c8e8" radius={0} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Progress trend */}
      <div className="bg-card border border-border">
        <div className="border-b border-border px-4 py-3">
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-sm uppercase tracking-widest text-foreground">
            Multi-Metric Trend — <span className="text-primary">{selectedTrainee.name}</span>
          </h2>
        </div>
        <div className="p-4 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData}>
              <CartesianGrid stroke="rgba(0,200,232,0.06)" vertical={false} />
              <XAxis dataKey="week" tick={{ fill: "#5a7899", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: "#5a7899", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#0c1425", border: "1px solid rgba(0,200,232,0.2)", color: "#c8d6e8", fontFamily: "JetBrains Mono", fontSize: 11 }} />
              <Line type="monotone" dataKey="readiness" stroke="#00c8e8" strokeWidth={2} dot={false} name="Overall" />
              <Line type="monotone" dataKey="config" stroke="#00e87a" strokeWidth={1.5} dot={false} name="Config" strokeDasharray="4 2" />
              <Line type="monotone" dataKey="trouble" stroke="#f59e0b" strokeWidth={1.5} dot={false} name="Troubleshoot" strokeDasharray="4 2" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Weakness patterns */}
      <div className="bg-card border border-border">
        <div className="border-b border-border px-4 py-3 flex items-center gap-2">
          <AlertTriangle size={14} className="text-amber-400" />
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-sm uppercase tracking-widest text-foreground">Cohort Weakness Patterns</h2>
        </div>
        <div className="divide-y divide-border">
          {weaknessPatterns.map((w, i) => (
            <div key={i} className="px-4 py-3 flex items-center gap-4">
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${w.severity === "high" ? "bg-destructive" : w.severity === "medium" ? "bg-amber-400" : "bg-muted-foreground"}`} />
              <span className="flex-1 text-foreground text-sm font-mono">{w.pattern}</span>
              <span className="text-muted-foreground text-xs font-mono">{w.trainees} trainees</span>
              <span className={`text-xs font-mono px-2 py-0.5 border ${w.severity === "high" ? "text-destructive border-destructive/30 bg-destructive/10" : w.severity === "medium" ? "text-amber-400 border-amber-700/40 bg-amber-900/10" : "text-muted-foreground border-border"}`}>
                {w.severity.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
