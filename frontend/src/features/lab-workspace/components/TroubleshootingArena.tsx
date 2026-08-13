import { useState } from "react";
import { AlertTriangle, CheckCircle, ChevronDown, ChevronRight, Clock, Terminal, Upload } from "lucide-react";

const scenario = {
  id: "TS-004",
  title: "OSPF Neighbor Down Between HQ and Branch",
  brief: "Branch office users report they cannot access any resources at HQ. The branch router shows no OSPF routes in the routing table. A junior technician performed maintenance on HQ-R1 yesterday evening and reported 'minor configuration cleanup.'",
  affected: "All 47 users at Branch-01 site",
  environment: "Simulated CLI / Command Output Analysis",
  timeLimit: 60,
  attemptsLeft: 2,
};

const cliOutputs = [
  {
    device: "HQ-R1",
    command: "show ip ospf neighbor",
    output: `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.0.0.2        1     EXSTART/DR      00:00:32    10.10.1.2       GigabitEthernet0/1`,
  },
  {
    device: "HQ-R1",
    command: "show ip ospf interface g0/1",
    output: `GigabitEthernet0/1 is up, line protocol is up
  Internet Address 10.10.1.1/30, Area 0, Attached via Network Statement
  Process ID 1, Router ID 192.168.1.1, Network Type BROADCAST, Cost: 1
  OSPF not enabled on this interface
  Transmit Delay is 1 sec, State DR, Priority 1
  Hello due in 00:00:05
  Neighbor Count is 0, Adjacent neighbor count is 0`,
  },
  {
    device: "BRANCH-R1",
    command: "show ip route ospf",
    output: `Codes: O - OSPF, IA - OSPF inter area
       (Gateway of last resort is not set)

[No OSPF routes in table]`,
  },
  {
    device: "HQ-R1",
    command: "show running-config | section router ospf",
    output: `router ospf 1
 router-id 192.168.1.1
 network 192.168.1.0 0.0.0.255 area 0
 network 10.10.0.0 0.0.0.255 area 0`,
  },
];

const workflowSteps = [
  { id: 1, label: "Identify Symptom", complete: true },
  { id: 2, label: "Identify Affected Scope", complete: true },
  { id: 3, label: "Determine OSI Layer", complete: false },
  { id: 4, label: "Gather Evidence", complete: false },
  { id: 5, label: "Identify Root Cause", complete: false },
  { id: 6, label: "Apply Correction", complete: false },
  { id: 7, label: "Verify Recovery", complete: false },
  { id: 8, label: "Document Prevention", complete: false },
];

export function TroubleshootingArena() {
  const [expandedCli, setExpandedCli] = useState<number | null>(0);
  const [report, setReport] = useState({
    symptom: "",
    affected: "",
    commands: "",
    rootCause: "",
    fix: "",
    verification: "",
    prevention: "",
  });
  const [timeLeft] = useState("47:23");

  return (
    <div className="p-6 space-y-5">
      <div className="border-b border-border pb-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-muted-foreground text-xs font-mono tracking-widest uppercase">EDMAPRA NRE // TROUBLESHOOTING ARENA</p>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.75rem", letterSpacing: "0.04em" }} className="text-foreground mt-1">
              {scenario.title}
            </h1>
            <p className="text-muted-foreground text-xs font-mono mt-0.5">Scenario {scenario.id} &nbsp;·&nbsp; {scenario.environment}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2 bg-destructive/10 border border-destructive/30 px-3 py-1.5">
              <Clock size={12} className="text-destructive" />
              <span className="text-destructive font-mono text-sm">{timeLeft}</span>
            </div>
            <span className="text-muted-foreground text-xs font-mono">{scenario.attemptsLeft} attempts remaining</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Brief + CLI */}
        <div className="lg:col-span-2 space-y-4">
          {/* Incident Brief */}
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3 flex items-center gap-2">
              <AlertTriangle size={14} className="text-amber-400" />
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-sm uppercase tracking-widest text-foreground">Incident Brief</h2>
            </div>
            <div className="p-4 space-y-3">
              <p className="text-foreground text-sm font-mono leading-relaxed">{scenario.brief}</p>
              <div className="flex items-center gap-2 pt-2 border-t border-border">
                <span className="text-muted-foreground text-xs font-mono">Affected:</span>
                <span className="text-amber-400 text-xs font-mono">{scenario.affected}</span>
              </div>
            </div>
          </div>

          {/* CLI Outputs */}
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3 flex items-center gap-2">
              <Terminal size={14} className="text-primary" />
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-sm uppercase tracking-widest text-foreground">Device Outputs</h2>
            </div>
            <div className="divide-y divide-border">
              {cliOutputs.map((cli, i) => (
                <div key={i}>
                  <button onClick={() => setExpandedCli(expandedCli === i ? null : i)} className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-secondary/50 transition-colors text-left">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono px-2 py-0.5 bg-secondary border border-border text-primary">{cli.device}</span>
                      <span className="text-foreground text-xs font-mono">{cli.command}</span>
                    </div>
                    {expandedCli === i ? <ChevronDown size={12} className="text-muted-foreground" /> : <ChevronRight size={12} className="text-muted-foreground" />}
                  </button>
                  {expandedCli === i && (
                    <div className="px-4 pb-3">
                      <pre className="bg-secondary border border-border p-3 text-xs font-mono text-accent overflow-x-auto leading-relaxed">{cli.output}</pre>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Report Form */}
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3">
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-sm uppercase tracking-widest text-foreground">Troubleshooting Report</h2>
              <p className="text-muted-foreground text-xs font-mono mt-0.5">Complete all fields before submission</p>
            </div>
            <div className="p-4 space-y-4">
              {[
                { key: "symptom", label: "Observed Symptom", placeholder: "Describe what is broken from the user's perspective..." },
                { key: "affected", label: "Affected Scope", placeholder: "Which users, devices, or services are affected?" },
                { key: "commands", label: "Commands Used & Findings", placeholder: "List the commands you ran and what each revealed..." },
                { key: "rootCause", label: "Root Cause", placeholder: "What is the specific technical reason for the failure?" },
                { key: "fix", label: "Fix Applied", placeholder: "What configuration change or action resolved the issue?" },
                { key: "verification", label: "Verification", placeholder: "How did you confirm service was restored?" },
                { key: "prevention", label: "Prevention Recommendation", placeholder: "What process or control would prevent this in future?" },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="block text-xs font-mono text-muted-foreground mb-1.5 uppercase tracking-widest">{label}</label>
                  <textarea
                    rows={3}
                    value={report[key as keyof typeof report]}
                    onChange={(e) => setReport({ ...report, [key]: e.target.value })}
                    placeholder={placeholder}
                    className="w-full bg-secondary border border-border text-foreground text-sm font-mono p-3 outline-none focus:border-primary/50 transition-colors placeholder:text-muted-foreground resize-none"
                  />
                </div>
              ))}
              <div className="flex gap-3 pt-2">
                <button className="flex-1 bg-primary text-primary-foreground font-mono text-sm py-2.5 hover:bg-primary/80 transition-colors flex items-center justify-center gap-2">
                  <Upload size={14} /> SUBMIT REPORT
                </button>
                <button className="px-4 border border-border text-muted-foreground font-mono text-sm hover:border-primary/30 hover:text-foreground transition-colors">
                  SAVE DRAFT
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Workflow tracker */}
        <div className="space-y-4">
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3">
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-sm uppercase tracking-widest text-foreground">Investigation Workflow</h2>
            </div>
            <div className="p-4 space-y-2">
              {workflowSteps.map((step, i) => (
                <div key={step.id} className="flex items-center gap-3">
                  <div className={`w-6 h-6 border flex items-center justify-center flex-shrink-0 ${step.complete ? "border-accent bg-accent/10" : i === workflowSteps.findIndex(s => !s.complete) ? "border-primary bg-primary/10" : "border-border bg-transparent"}`}>
                    {step.complete ? (
                      <CheckCircle size={12} className="text-accent" />
                    ) : (
                      <span className="text-xs font-mono text-muted-foreground">{step.id}</span>
                    )}
                  </div>
                  <span className={`text-sm font-mono ${step.complete ? "text-accent" : i === workflowSteps.findIndex(s => !s.complete) ? "text-foreground" : "text-muted-foreground"}`}>
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-amber-700/30">
            <div className="border-b border-amber-700/30 px-4 py-3 flex items-center gap-2">
              <AlertTriangle size={12} className="text-amber-400" />
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }} className="text-xs uppercase tracking-widest text-amber-400">Examiner Hints</h3>
            </div>
            <div className="p-4 space-y-2">
              <p className="text-muted-foreground text-xs font-mono leading-relaxed">Focus on the OSPF network statement mismatch. Compare the actual interface subnet against what is advertised.</p>
              <p className="text-muted-foreground text-xs font-mono leading-relaxed">Check if the interface 10.10.1.x falls within the advertised network range in the OSPF process.</p>
            </div>
          </div>

          <div className="bg-card border border-border p-4">
            <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }} className="text-xs uppercase tracking-widest text-muted-foreground mb-3">Success Criteria</h3>
            <div className="space-y-1.5">
              {[
                "OSPF neighbor relationship FULL state",
                "Branch routing table shows HQ routes",
                "Successful ping from branch to HQ server",
                "Root cause correctly identified",
                "Prevention documented",
              ].map((c, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 border border-border" />
                  <span className="text-xs font-mono text-muted-foreground">{c}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
