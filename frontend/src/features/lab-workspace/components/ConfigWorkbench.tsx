import { useState } from "react";
import { CheckCircle, ChevronDown, ChevronRight, Clock, Terminal, Upload, XCircle, AlertTriangle, Zap } from "lucide-react";

interface Task {
  id: string;
  title: string;
  objective: string;
  device: string;
  requiredOutputs: string[];
  verificationCommands: string[];
  hints: string[];
  referenceConfig: string;
  status: "pending" | "in-progress" | "submitted" | "passed" | "failed";
  points: number;
}

const tasks: Task[] = [
  {
    id: "T1",
    title: "Configure VLANs and Trunk Links",
    objective: "Create VLAN 10 (Admin), VLAN 20 (Finance), VLAN 30 (Guest), VLAN 40 (Servers) on SW1. Configure the uplink to HQ-R1 as a trunk carrying all four VLANs.",
    device: "HQ-SW1",
    requiredOutputs: ["show vlan brief", "show interfaces trunk"],
    verificationCommands: ["show vlan brief", "show interfaces trunk", "show running-config | section vlan"],
    hints: [
      "Create VLANs in global config mode with 'vlan <id>' then 'name <name>'",
      "Set the trunk encapsulation to dot1q before setting the mode",
      "Use 'switchport trunk allowed vlan 10,20,30,40' to restrict trunk",
    ],
    referenceConfig: `! Create VLANs
vlan 10
 name Admin
vlan 20
 name Finance
vlan 30
 name Guest
vlan 40
 name Servers

! Configure trunk to router
interface GigabitEthernet0/1
 switchport trunk encapsulation dot1q
 switchport mode trunk
 switchport trunk allowed vlan 10,20,30,40`,
    status: "passed",
    points: 15,
  },
  {
    id: "T2",
    title: "Configure Inter-VLAN Routing (Router-on-a-Stick)",
    objective: "Configure subinterfaces on HQ-R1 Gi0/0 for each VLAN with correct IP addressing. Enable routing between Admin and Finance VLANs while blocking Guest from reaching internal networks.",
    device: "HQ-R1",
    requiredOutputs: ["show ip interface brief", "show running-config | section interface"],
    verificationCommands: ["show ip interface brief", "show ip route", "ping 192.168.10.1 source 192.168.20.1"],
    hints: [
      "Subinterface syntax: interface Gi0/0.10 — the VLAN number matches the subinterface number by convention",
      "encapsulation dot1Q 10 must be the first command on the subinterface",
      "The physical interface must be 'no shutdown' with no IP address itself",
    ],
    referenceConfig: `interface GigabitEthernet0/0
 no ip address
 no shutdown

interface GigabitEthernet0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.1 255.255.255.0

interface GigabitEthernet0/0.20
 encapsulation dot1Q 20
 ip address 192.168.20.1 255.255.255.0

interface GigabitEthernet0/0.30
 encapsulation dot1Q 30
 ip address 192.168.30.1 255.255.255.0

interface GigabitEthernet0/0.40
 encapsulation dot1Q 40
 ip address 192.168.40.1 255.255.255.0`,
    status: "in-progress",
    points: 20,
  },
  {
    id: "T3",
    title: "Configure OSPF Area 0",
    objective: "Enable OSPF process 1 on HQ-R1, BRANCH-R1, and DC-R1. Advertise all internal networks in Area 0. Verify neighbor relationships are in FULL state.",
    device: "All Routers",
    requiredOutputs: ["show ip ospf neighbor", "show ip route ospf"],
    verificationCommands: ["show ip ospf neighbor", "show ip route ospf", "show ip ospf interface"],
    hints: [
      "OSPF router-id should be set manually using 'router-id X.X.X.X' for predictability",
      "Wildcard masks are the inverse of subnet masks",
      "Check that both routers are in the same OSPF area on the link between them",
    ],
    referenceConfig: `router ospf 1
 router-id 1.1.1.1
 network 192.168.10.0 0.0.0.255 area 0
 network 192.168.20.0 0.0.0.255 area 0
 network 10.10.1.0 0.0.0.3 area 0
 network 10.10.2.0 0.0.0.3 area 0`,
    status: "pending",
    points: 20,
  },
  {
    id: "T4",
    title: "Configure DHCP Relay (ip helper-address)",
    objective: "Configure DHCP relay on HQ-R1 so that Finance VLAN (VLAN 20) clients receive addresses from the DHCP server at 192.168.40.100.",
    device: "HQ-R1",
    requiredOutputs: ["show running-config | section interface", "show ip helper-address"],
    verificationCommands: ["show running-config | include helper", "ipconfig (from Finance PC)"],
    hints: [
      "ip helper-address is configured on the router interface facing the client VLAN, not the server VLAN",
      "The helper address points to the DHCP server's IP address",
      "DHCP must be enabled and the pool must match the VLAN subnet",
    ],
    referenceConfig: `interface GigabitEthernet0/0.20
 encapsulation dot1Q 20
 ip address 192.168.20.1 255.255.255.0
 ip helper-address 192.168.40.100`,
    status: "pending",
    points: 15,
  },
  {
    id: "T5",
    title: "Configure NAT Overload (PAT)",
    objective: "Configure PAT on HQ-R1 so that Admin and Finance VLANs can access the internet through the outside interface Gi0/1 (203.0.113.1).",
    device: "HQ-R1",
    requiredOutputs: ["show ip nat translations", "show ip nat statistics"],
    verificationCommands: ["show ip nat translations", "show ip nat statistics", "ping 8.8.8.8 (from internal PC)"],
    hints: [
      "Define an access-list to match internal source addresses before applying NAT",
      "ip nat inside source list <ACL> interface <outside-int> overload",
      "Mark inside/outside interfaces with 'ip nat inside' and 'ip nat outside'",
    ],
    referenceConfig: `access-list 10 permit 192.168.10.0 0.0.0.255
access-list 10 permit 192.168.20.0 0.0.0.255

ip nat inside source list 10 interface GigabitEthernet0/1 overload

interface GigabitEthernet0/0.10
 ip nat inside
interface GigabitEthernet0/0.20
 ip nat inside
interface GigabitEthernet0/1
 ip nat outside`,
    status: "pending",
    points: 15,
  },
];

const statusMeta: Record<string, { label: string; color: string }> = {
  pending: { label: "PENDING", color: "text-muted-foreground border-border" },
  "in-progress": { label: "IN PROGRESS", color: "text-primary border-primary/30 bg-primary/10" },
  submitted: { label: "SUBMITTED", color: "text-amber-400 border-amber-700/40 bg-amber-900/10" },
  passed: { label: "PASSED", color: "text-accent border-accent/30 bg-accent/10" },
  failed: { label: "FAILED", color: "text-destructive border-destructive/30 bg-destructive/10" },
};

export function ConfigWorkbench() {
  const [selectedTask, setSelectedTask] = useState<Task>(tasks[1]);
  const [showRef, setShowRef] = useState(false);
  const [outputs, setOutputs] = useState<Record<string, string>>({});
  const [explanation, setExplanation] = useState("");
  const [expandedHints, setExpandedHints] = useState(false);

  const totalPts = tasks.reduce((s, t) => s + t.points, 0);
  const earnedPts = tasks.filter(t => t.status === "passed").reduce((s, t) => s + t.points, 0);

  return (
    <div className="p-6 space-y-5">
      <div className="border-b border-border pb-4">
        <p className="text-muted-foreground text-xs font-mono tracking-widest uppercase">EDMAPRA NRE // CONFIGURATION WORKBENCH</p>
        <h1
          style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.75rem", letterSpacing: "0.04em" }}
          className="text-foreground mt-1"
        >
          Configuration Workbench
        </h1>
        <p className="text-muted-foreground text-sm font-mono mt-0.5">
          Scenario: Enterprise Routing &amp; Switching Build — {tasks.length} configuration tasks
        </p>
      </div>

      {/* Score bar */}
      <div className="bg-card border border-border px-4 py-3 flex items-center gap-4">
        <span className="text-muted-foreground text-xs font-mono uppercase tracking-widest flex-shrink-0">Score</span>
        <div className="flex-1 h-1.5 bg-secondary">
          <div className="h-full bg-primary transition-all" style={{ width: `${(earnedPts / totalPts) * 100}%` }} />
        </div>
        <span className="text-primary font-mono text-xs flex-shrink-0">{earnedPts}/{totalPts} pts</span>
        <span className="text-muted-foreground text-xs font-mono flex items-center gap-1">
          <Clock size={10} /> 55:40 remaining
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Task list */}
        <div className="bg-card border border-border">
          <div className="border-b border-border px-4 py-3">
            <h2
              style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }}
              className="text-xs uppercase tracking-widest text-foreground"
            >
              Tasks
            </h2>
          </div>
          <div className="divide-y divide-border">
            {tasks.map(t => {
              const meta = statusMeta[t.status];
              const active = selectedTask.id === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setSelectedTask(t)}
                  className={`w-full text-left px-4 py-3 hover:bg-secondary/50 transition-colors ${active ? "bg-secondary/80 border-l-2 border-primary" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-primary text-xs font-mono flex-shrink-0">{t.id}</span>
                    <span className={`text-xs font-mono px-1.5 py-0.5 border ${meta.color}`}>{meta.label}</span>
                  </div>
                  <p className="text-foreground text-xs font-mono leading-snug">{t.title}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-muted-foreground text-xs font-mono">{t.device}</span>
                    <span className="text-muted-foreground text-xs font-mono">{t.points}pts</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main workbench */}
        <div className="lg:col-span-3 space-y-4">
          {/* Task header */}
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-primary text-xs font-mono">{selectedTask.id}</span>
                  <span className={`text-xs font-mono px-2 py-0.5 border ${statusMeta[selectedTask.status].color}`}>
                    {statusMeta[selectedTask.status].label}
                  </span>
                  <span className="text-muted-foreground text-xs font-mono">{selectedTask.points} points</span>
                </div>
                <h2
                  style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.1rem" }}
                  className="text-foreground"
                >
                  {selectedTask.title}
                </h2>
                <p className="text-muted-foreground text-xs font-mono mt-0.5">Device: <span className="text-primary">{selectedTask.device}</span></p>
              </div>
              {selectedTask.status === "passed" && <CheckCircle size={18} className="text-accent flex-shrink-0" />}
            </div>
            <div className="px-4 py-3">
              <p className="text-muted-foreground text-xs font-mono uppercase tracking-widest mb-1.5">Objective</p>
              <p className="text-foreground text-sm font-mono leading-relaxed">{selectedTask.objective}</p>
            </div>
          </div>

          {/* Required outputs */}
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3 flex items-center gap-2">
              <Terminal size={13} className="text-primary" />
              <h3
                style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }}
                className="text-xs uppercase tracking-widest text-foreground"
              >
                Submit Command Outputs
              </h3>
            </div>
            <div className="p-4 space-y-4">
              {selectedTask.requiredOutputs.map((cmd) => (
                <div key={cmd}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-accent text-xs font-mono bg-secondary border border-border px-2 py-0.5">{cmd}</span>
                    {outputs[cmd] ? (
                      <CheckCircle size={12} className="text-accent" />
                    ) : (
                      <XCircle size={12} className="text-muted-foreground" />
                    )}
                  </div>
                  <textarea
                    rows={5}
                    value={outputs[cmd] || ""}
                    onChange={e => setOutputs(o => ({ ...o, [cmd]: e.target.value }))}
                    placeholder={`Paste your '${cmd}' output here...\n\nExample:\nHQ-R1# ${cmd}\n...`}
                    className="w-full bg-secondary border border-border text-accent text-xs font-mono p-3 outline-none focus:border-primary/50 transition-colors placeholder:text-muted-foreground resize-none leading-relaxed"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Explanation */}
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3">
              <h3
                style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }}
                className="text-xs uppercase tracking-widest text-foreground"
              >
                Configuration Explanation
              </h3>
              <p className="text-muted-foreground text-xs font-mono mt-0.5">Explain what you configured, why, and how it works</p>
            </div>
            <div className="p-4">
              <textarea
                rows={5}
                value={explanation}
                onChange={e => setExplanation(e.target.value)}
                placeholder="Describe what you configured on each device and explain how the configuration achieves the stated objective. Include any important decisions you made during implementation..."
                className="w-full bg-secondary border border-border text-foreground text-sm font-mono p-3 outline-none focus:border-primary/50 transition-colors placeholder:text-muted-foreground resize-none"
              />
            </div>
          </div>

          {/* Hints + Reference */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-card border border-amber-700/30">
              <button
                onClick={() => setExpandedHints(h => !h)}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-secondary/40 transition-colors text-left"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle size={12} className="text-amber-400" />
                  <h3
                    style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}
                    className="text-xs uppercase tracking-widest text-amber-400"
                  >
                    Hints ({selectedTask.hints.length})
                  </h3>
                </div>
                {expandedHints ? <ChevronDown size={12} className="text-muted-foreground" /> : <ChevronRight size={12} className="text-muted-foreground" />}
              </button>
              {expandedHints && (
                <div className="px-4 pb-4 space-y-2">
                  {selectedTask.hints.map((h, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="text-amber-400 text-xs font-mono flex-shrink-0 mt-0.5">{i + 1}.</span>
                      <p className="text-foreground text-xs font-mono leading-relaxed">{h}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-card border border-border">
              <button
                onClick={() => setShowRef(r => !r)}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-secondary/40 transition-colors text-left"
              >
                <div className="flex items-center gap-2">
                  <Terminal size={12} className="text-primary" />
                  <h3
                    style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}
                    className="text-xs uppercase tracking-widest text-foreground"
                  >
                    Reference Config
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground text-xs font-mono">{showRef ? "Hide" : "Show"}</span>
                  {showRef ? <ChevronDown size={12} className="text-muted-foreground" /> : <ChevronRight size={12} className="text-muted-foreground" />}
                </div>
              </button>
              {showRef && (
                <div className="px-4 pb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap size={11} className="text-amber-400" />
                    <p className="text-amber-400 text-xs font-mono">Only view after attempting — comparing reduces learning</p>
                  </div>
                  <pre className="bg-secondary border border-border p-3 text-xs font-mono text-accent overflow-x-auto leading-relaxed">
                    {selectedTask.referenceConfig}
                  </pre>
                </div>
              )}
            </div>
          </div>

          {/* Verification commands reference */}
          <div className="bg-card border border-border px-4 py-3">
            <p className="text-muted-foreground text-xs font-mono uppercase tracking-widest mb-2">Verification Commands to Run</p>
            <div className="flex flex-wrap gap-2">
              {selectedTask.verificationCommands.map(cmd => (
                <span key={cmd} className="text-xs font-mono px-2 py-0.5 bg-secondary border border-border text-primary">{cmd}</span>
              ))}
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3">
            <button
              className="flex-1 bg-primary text-primary-foreground font-mono text-sm py-2.5 hover:bg-primary/80 transition-colors flex items-center justify-center gap-2"
            >
              <Upload size={14} /> SUBMIT TASK FOR REVIEW
            </button>
            <button className="border border-border text-muted-foreground font-mono text-sm px-4 py-2.5 hover:border-primary/30 hover:text-foreground transition-colors">
              SAVE DRAFT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
