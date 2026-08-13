import { useState } from "react";
import { Shield, Terminal, CheckCircle, Clock, AlertTriangle, Lock } from "lucide-react";

const auditItems = [
  { device: "HQ-R1", check: "Telnet disabled", compliant: true },
  { device: "HQ-R1", check: "SSH v2 enabled", compliant: true },
  { device: "HQ-R1", check: "Passwords encrypted (service password-encryption)", compliant: true },
  { device: "HQ-R1", check: "Login timeout configured", compliant: true },
  { device: "HQ-R1", check: "Console login required", compliant: false },
  { device: "HQ-SW1", check: "Telnet disabled", compliant: false },
  { device: "HQ-SW1", check: "SSH v2 enabled", compliant: false },
  { device: "HQ-SW1", check: "Passwords encrypted", compliant: true },
  { device: "HQ-SW1", check: "Management VLAN isolated", compliant: true },
  { device: "HQ-SW1", check: "Port security enabled on access ports", compliant: false },
  { device: "BRANCH-SW1", check: "Telnet disabled", compliant: true },
  { device: "BRANCH-SW1", check: "DHCP Snooping enabled", compliant: false },
  { device: "BRANCH-SW1", check: "Dynamic ARP Inspection enabled", compliant: false },
  { device: "BRANCH-SW1", check: "Port security configured", compliant: true },
];

const devices = ["HQ-R1", "HQ-SW1", "BRANCH-SW1"];

const hardCommands = [
  { label: "Disable Telnet", cmd: "line vty 0 4\n no transport input telnet\n transport input ssh" },
  { label: "Enable SSH v2", cmd: "ip domain-name ets.ntech\ncrypto key generate rsa modulus 2048\nip ssh version 2" },
  { label: "Encrypt Passwords", cmd: "service password-encryption\nenable secret ETS.NTECHsecure2026" },
  { label: "Create Admin User", cmd: "username admin privilege 15 secret AdminPass2026" },
  { label: "Login Timeout", cmd: "line vty 0 4\n exec-timeout 10 0" },
  { label: "Enable DHCP Snooping", cmd: "ip dhcp snooping\nip dhcp snooping vlan 10,20,30,40" },
];

export function SecurityZone() {
  const [selectedDevice, setSelectedDevice] = useState("All Devices");
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const filtered = selectedDevice === "All Devices" ? auditItems : auditItems.filter(a => a.device === selectedDevice);
  const compliantCount = filtered.filter(a => a.compliant).length;

  return (
    <div className="p-6 space-y-5">
      <div className="border-b border-border pb-4">
        <p className="text-muted-foreground text-xs font-mono tracking-widest uppercase">EDMAPRA NRE // SECURITY &amp; HARDENING ZONE</p>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.75rem", letterSpacing: "0.04em" }} className="text-foreground mt-1">
          Security &amp; Hardening Zone
        </h1>
        <p className="text-muted-foreground text-sm font-mono mt-0.5">Scenario: SSH Hardening Audit — ETS.NTECH Training Network</p>
      </div>

      {/* Alert banner */}
      <div className="border border-amber-700/40 bg-amber-900/10 px-4 py-3 flex items-start gap-3">
        <AlertTriangle size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-amber-400 text-xs font-mono uppercase tracking-widest">Audit Alert</p>
          <p className="text-foreground text-sm font-mono mt-0.5">An external audit report identified that network devices still allow Telnet access and have weak credential management. You have been tasked with hardening all devices for secure remote administration.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Compliance audit */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield size={14} className="text-primary" />
                <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">Compliance Audit Results</h2>
              </div>
              <div className="flex items-center gap-3">
                {["All Devices", ...devices].map((d) => (
                  <button key={d} onClick={() => setSelectedDevice(d)} className={`text-xs font-mono px-2 py-1 transition-colors ${selectedDevice === d ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div className="px-4 py-2 flex items-center gap-3">
              <div className="flex-1 h-1.5 bg-secondary">
                <div className="h-full bg-accent transition-all" style={{ width: `${(compliantCount / filtered.length) * 100}%` }} />
              </div>
              <span className="text-xs font-mono text-muted-foreground">{compliantCount}/{filtered.length} compliant</span>
            </div>
            <div className="divide-y divide-border">
              {filtered.map((a, i) => (
                <div key={i} className="px-4 py-2.5 flex items-center gap-4">
                  {a.compliant
                    ? <CheckCircle size={13} className="text-accent flex-shrink-0" />
                    : <AlertTriangle size={13} className="text-destructive flex-shrink-0" />}
                  <span className="text-xs font-mono text-primary flex-shrink-0 w-24">{a.device}</span>
                  <span className={`text-sm font-mono flex-1 ${a.compliant ? "text-foreground" : "text-destructive"}`}>{a.check}</span>
                  <span className={`text-xs font-mono px-2 py-0.5 border ${a.compliant ? "text-accent border-accent/30 bg-accent/10" : "text-destructive border-destructive/30 bg-destructive/10"}`}>
                    {a.compliant ? "PASS" : "FAIL"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Hardening task */}
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3 flex items-center gap-2">
              <Lock size={14} className="text-primary" />
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">Hardening Report</h2>
            </div>
            <div className="p-4 space-y-3">
              {[
                { key: "actions", label: "Hardening Actions Taken", placeholder: "List each device and the commands applied..." },
                { key: "verification", label: "Verification Evidence", placeholder: "Paste show ip ssh, show users, show run | section line vty output..." },
                { key: "remaining", label: "Remaining Risk Items", placeholder: "What could not be fully resolved and why..." },
                { key: "explain", label: "Security Explanation for Management", placeholder: "Non-technical summary of what was done and why it matters..." },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="block text-xs font-mono text-muted-foreground mb-1 uppercase tracking-widest">{label}</label>
                  <textarea rows={3} value={answers[key] || ""} onChange={e => setAnswers({ ...answers, [key]: e.target.value })} placeholder={placeholder} className="w-full bg-secondary border border-border text-foreground text-sm font-mono p-3 outline-none focus:border-primary/50 transition-colors placeholder:text-muted-foreground resize-none" />
                </div>
              ))}
              <button className="w-full bg-primary text-primary-foreground font-mono text-sm py-2.5 hover:bg-primary/80 transition-colors mt-2">
                SUBMIT HARDENING REPORT
              </button>
            </div>
          </div>
        </div>

        {/* Command reference */}
        <div className="space-y-4">
          <div className="bg-card border border-border">
            <div className="border-b border-border px-4 py-3 flex items-center gap-2">
              <Terminal size={14} className="text-primary" />
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-xs uppercase tracking-widest text-foreground">Hardening Commands</h3>
            </div>
            <div className="p-3 space-y-3">
              {hardCommands.map((c) => (
                <div key={c.label}>
                  <p className="text-muted-foreground text-xs font-mono mb-1">{c.label}</p>
                  <pre className="bg-secondary border border-border p-2 text-xs font-mono text-accent overflow-x-auto">{c.cmd}</pre>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border p-4">
            <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }} className="text-xs uppercase tracking-widest text-muted-foreground mb-3">Skill Areas Tested</h3>
            <div className="space-y-1.5">
              {["SSH v2 Configuration", "Local User Database", "VTY Line Hardening", "Password Encryption", "DHCP Snooping", "Dynamic ARP Inspection", "Port Security", "Management VLAN Isolation"].map(s => (
                <div key={s} className="flex items-center gap-2">
                  <div className="w-1 h-1 bg-primary rounded-full" />
                  <span className="text-xs font-mono text-muted-foreground">{s}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
