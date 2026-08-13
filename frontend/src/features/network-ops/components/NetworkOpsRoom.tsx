import { useState } from "react";
import { Activity, CheckCircle, Clock, Server, Wifi, AlertTriangle, XCircle, RefreshCw } from "lucide-react";

const deviceStatus = [
  { name: "HQ-R1", type: "Router", ip: "10.0.0.1", status: "up", cpu: 12, mem: 34, uptime: "14d 03:22", interfaces: { up: 4, down: 0 } },
  { name: "BRANCH-R1", type: "Router", ip: "10.0.0.2", status: "up", cpu: 8, mem: 28, uptime: "14d 03:18", interfaces: { up: 3, down: 0 } },
  { name: "DC-R1", type: "Router", ip: "10.0.0.3", status: "up", cpu: 22, mem: 41, uptime: "14d 03:20", interfaces: { up: 6, down: 1 } },
  { name: "HQ-SW1", type: "Switch", ip: "192.168.1.10", status: "up", cpu: 5, mem: 18, uptime: "14d 03:22", interfaces: { up: 22, down: 2 } },
  { name: "HQ-SW2", type: "Switch", ip: "192.168.1.11", status: "warning", cpu: 45, mem: 62, uptime: "14d 03:22", interfaces: { up: 20, down: 4 } },
  { name: "BRANCH-SW1", type: "Switch", ip: "192.168.2.10", status: "up", cpu: 7, mem: 22, uptime: "14d 03:15", interfaces: { up: 12, down: 0 } },
  { name: "DHCP-SRV", type: "Server", ip: "192.168.1.100", status: "up", cpu: 15, mem: 48, uptime: "21d 06:11", interfaces: { up: 2, down: 0 } },
  { name: "DNS-SRV", type: "Server", ip: "192.168.1.101", status: "up", cpu: 9, mem: 31, uptime: "21d 06:11", interfaces: { up: 2, down: 0 } },
];

const incidents = [
  { id: "INC-0091", desc: "HQ-SW2 CPU spike above 40%", severity: "medium", opened: "06:18", status: "open" },
  { id: "INC-0090", desc: "DC-R1 Gi0/5 interface down", severity: "low", opened: "05:02", status: "investigating" },
  { id: "INC-0088", desc: "DHCP pool utilization at 89%", severity: "medium", opened: "2d ago", status: "monitoring" },
];

const dhcpPools = [
  { name: "VLAN10-Admin", subnet: "192.168.10.0/24", used: 34, total: 100, available: 66 },
  { name: "VLAN20-Finance", subnet: "192.168.20.0/24", used: 78, total: 100, available: 22 },
  { name: "VLAN30-Guest", subnet: "192.168.30.0/28", used: 12, total: 14, available: 2 },
  { name: "VLAN40-Servers", subnet: "192.168.40.0/26", used: 18, total: 62, available: 44 },
];

function StatusDot({ status }: { status: string }) {
  const colors: Record<string, string> = { up: "bg-accent", warning: "bg-amber-400", down: "bg-destructive" };
  return <span className={`inline-block w-2 h-2 rounded-full ${colors[status] || colors.down}`} />;
}

function UtilBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct = (value / max) * 100;
  const color = pct > 80 ? "bg-destructive" : pct > 60 ? "bg-amber-400" : "bg-accent";
  return (
    <div className="flex items-center gap-2">
      <div className="w-12 h-1 bg-secondary">
        <div className={`h-full ${color} transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-mono text-muted-foreground">{value}%</span>
    </div>
  );
}

export function NetworkOpsRoom() {
  const [lastCheck] = useState("2026-06-17 09:42:00 UTC");

  return (
    <div className="p-6 space-y-5">
      <div className="border-b border-border pb-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-muted-foreground text-xs font-mono tracking-widest uppercase">EDMAPRA NRE // NETWORK OPERATIONS ROOM</p>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.75rem", letterSpacing: "0.04em" }} className="text-foreground mt-1">
              Daily Health Check
            </h1>
            <p className="text-muted-foreground text-sm font-mono mt-0.5">ETS.NTECH Training Network — NOC Trainee Station</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2 text-accent bg-accent/10 border border-accent/30 px-3 py-1.5">
              <CheckCircle size={12} />
              <span className="text-xs font-mono">HEALTH CHECK ACTIVE</span>
            </div>
            <span className="text-muted-foreground text-xs font-mono flex items-center gap-1"><Clock size={10} />{lastCheck}</span>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Devices Online", value: `${deviceStatus.filter(d => d.status === "up").length}/${deviceStatus.length}`, color: "bg-accent" },
          { label: "Open Incidents", value: String(incidents.filter(i => i.status === "open").length), color: "bg-destructive" },
          { label: "Devices Warning", value: String(deviceStatus.filter(d => d.status === "warning").length), color: "bg-amber-500" },
          { label: "Services Normal", value: "DHCP · DNS · NAT", color: "bg-primary" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-card border border-border p-4 relative overflow-hidden">
            <div className={`absolute top-0 left-0 w-1 h-full ${color}`} />
            <div className="pl-3">
              <p className="text-muted-foreground text-xs font-mono uppercase tracking-widest">{label}</p>
              <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.4rem", lineHeight: 1 }} className="text-foreground mt-1">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Device table */}
      <div className="bg-card border border-border">
        <div className="border-b border-border px-4 py-3 flex items-center justify-between">
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-sm uppercase tracking-widest text-foreground">Device Inventory &amp; Status</h2>
          <button className="text-xs font-mono text-muted-foreground flex items-center gap-1 hover:text-primary transition-colors">
            <RefreshCw size={10} /> Refresh
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-mono">
            <thead>
              <tr className="border-b border-border">
                {["Status", "Device", "Type", "IP Address", "CPU", "Memory", "Interfaces", "Uptime"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 text-xs text-muted-foreground uppercase tracking-widest font-normal">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {deviceStatus.map((d) => (
                <tr key={d.name} className={`hover:bg-secondary/40 transition-colors ${d.status === "warning" ? "bg-amber-950/10" : ""}`}>
                  <td className="px-4 py-3"><StatusDot status={d.status} /></td>
                  <td className="px-4 py-3 text-foreground">{d.name}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{d.type}</td>
                  <td className="px-4 py-3 text-primary">{d.ip}</td>
                  <td className="px-4 py-3"><UtilBar value={d.cpu} /></td>
                  <td className="px-4 py-3"><UtilBar value={d.mem} /></td>
                  <td className="px-4 py-3">
                    <span className="text-accent">{d.interfaces.up}</span>
                    {d.interfaces.down > 0 && <span className="text-destructive">/{d.interfaces.down}</span>}
                    <span className="text-muted-foreground"> up</span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{d.uptime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* DHCP Pools */}
        <div className="bg-card border border-border">
          <div className="border-b border-border px-4 py-3 flex items-center gap-2">
            <Server size={14} className="text-primary" />
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-sm uppercase tracking-widest text-foreground">DHCP Pool Utilization</h2>
          </div>
          <div className="p-4 space-y-4">
            {dhcpPools.map((p) => {
              const pct = Math.round((p.used / p.total) * 100);
              return (
                <div key={p.name}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-foreground text-xs font-mono">{p.name}</span>
                    <span className={`text-xs font-mono ${pct > 85 ? "text-destructive" : pct > 70 ? "text-amber-400" : "text-muted-foreground"}`}>{p.used}/{p.total} leases ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 bg-secondary">
                    <div className={`h-full transition-all ${pct > 85 ? "bg-destructive" : pct > 70 ? "bg-amber-400" : "bg-primary"}`} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-muted-foreground text-xs font-mono mt-0.5">{p.subnet} — {p.available} available</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Incidents */}
        <div className="bg-card border border-border">
          <div className="border-b border-border px-4 py-3 flex items-center gap-2">
            <AlertTriangle size={14} className="text-amber-400" />
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }} className="text-sm uppercase tracking-widest text-foreground">Open Incidents</h2>
          </div>
          <div className="divide-y divide-border">
            {incidents.map((inc) => (
              <div key={inc.id} className="px-4 py-3 flex items-center gap-4">
                <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${inc.severity === "high" ? "bg-destructive" : inc.severity === "medium" ? "bg-amber-400" : "bg-muted-foreground"}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-foreground text-xs font-mono">{inc.desc}</p>
                  <p className="text-muted-foreground text-xs font-mono mt-0.5">{inc.id} &nbsp;·&nbsp; Opened {inc.opened}</p>
                </div>
                <span className={`text-xs font-mono px-2 py-0.5 border flex-shrink-0 ${inc.status === "open" ? "text-destructive border-destructive/30 bg-destructive/10" : inc.status === "investigating" ? "text-amber-400 border-amber-700/40 bg-amber-900/10" : "text-muted-foreground border-border"}`}>
                  {inc.status.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t border-border p-4">
            <p className="text-muted-foreground text-xs font-mono mb-2">Ops Report Due</p>
            <button className="w-full border border-primary/30 text-primary font-mono text-xs py-2 hover:bg-primary/10 transition-colors">
              GENERATE DAILY OPS REPORT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
