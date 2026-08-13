import { useState } from "react";
import { AlertTriangle, CheckCircle, ChevronDown, ChevronUp, Download, Info, Plus, Save, Trash2, Upload } from "lucide-react";

const scenario = {
  title: "ETS.NTECH Training Network — Three-Department Design",
  brief:
    "ETS.NTECH is deploying a training network for three departments: Administration, Technical Team, and Guest Wi-Fi. A fourth segment is required for servers. Future growth of 30% must be accommodated. Internet access is required for all departments except servers. Guest traffic must be isolated from internal networks.",
  block: "192.168.50.0/24",
  requirements: [
    "Minimum 40 hosts for Administration",
    "Minimum 25 hosts for Technical Team",
    "Minimum 20 hosts for Guest Wi-Fi",
    "Minimum 10 hosts for Servers",
    "Future growth allowance of 30%",
    "Guest VLAN must not reach internal VLANs",
    "Servers must not have direct internet access",
    "Each segment needs its own DHCP pool",
  ],
};

interface VlanRow {
  id: string;
  vlanId: string;
  name: string;
  subnet: string;
  prefix: string;
  gateway: string;
  dhcpStart: string;
  dhcpEnd: string;
  hosts: string;
  purpose: string;
}

const defaultVlans: VlanRow[] = [
  { id: "1", vlanId: "10", name: "Administration", subnet: "192.168.50.0", prefix: "/26", gateway: "192.168.50.1", dhcpStart: "192.168.50.10", dhcpEnd: "192.168.50.62", hosts: "62", purpose: "Staff workstations, printers" },
  { id: "2", vlanId: "20", name: "Technical Team", subnet: "192.168.50.64", prefix: "/27", gateway: "192.168.50.65", dhcpStart: "192.168.50.70", dhcpEnd: "192.168.50.94", hosts: "30", purpose: "Lab devices, engineer workstations" },
  { id: "3", vlanId: "30", name: "Guest Wi-Fi", subnet: "192.168.50.96", prefix: "/27", gateway: "192.168.50.97", dhcpStart: "192.168.50.100", dhcpEnd: "192.168.50.126", hosts: "30", purpose: "Visitor internet access only" },
  { id: "4", vlanId: "40", name: "Servers", subnet: "192.168.50.128", prefix: "/28", gateway: "192.168.50.129", dhcpStart: "192.168.50.132", dhcpEnd: "192.168.50.142", hosts: "14", purpose: "File server, DNS, DHCP server" },
];

const prefixOptions = ["/24", "/25", "/26", "/27", "/28", "/29", "/30"];
const hostCounts: Record<string, string> = { "/24": "254", "/25": "126", "/26": "62", "/27": "30", "/28": "14", "/29": "6", "/30": "2" };

interface Section {
  key: string;
  label: string;
  placeholder: string;
  rows: number;
}

const textSections: Section[] = [
  { key: "routing", label: "Routing Strategy", placeholder: "Describe your routing approach — static, OSPF, inter-VLAN routing method, default gateway placement...", rows: 3 },
  { key: "security", label: "Security Zone Plan", placeholder: "Which VLANs are restricted from each other? ACL placement? Management VLAN? DMZ concept?", rows: 3 },
  { key: "redundancy", label: "Redundancy Plan", placeholder: "Uplink redundancy, spanning tree, failover approach...", rows: 2 },
  { key: "growth", label: "Growth Notes", placeholder: "How does this design accommodate 30% growth? Which subnets have room?", rows: 2 },
  { key: "risks", label: "Risk Notes", placeholder: "What are the design weaknesses or constraints? What would you change with more address space?", rows: 2 },
];

function InputCell({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full bg-transparent text-foreground text-xs font-mono px-1 py-0.5 outline-none focus:bg-secondary/80 transition-colors placeholder:text-muted-foreground border-b border-transparent focus:border-primary/30"
    />
  );
}

export function NetworkDesignStudio() {
  const [vlans, setVlans] = useState<VlanRow[]>(defaultVlans);
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [showValidation, setShowValidation] = useState(false);
  const [expandedReq, setExpandedReq] = useState(true);
  const [saved, setSaved] = useState(false);

  function updateVlan(id: string, field: keyof VlanRow, value: string) {
    setVlans(vs =>
      vs.map(v => {
        if (v.id !== id) return v;
        const updated = { ...v, [field]: value };
        if (field === "prefix") updated.hosts = hostCounts[value] || "";
        return updated;
      })
    );
    setSaved(false);
  }

  function addVlan() {
    setVlans(vs => [
      ...vs,
      { id: String(Date.now()), vlanId: "", name: "", subnet: "", prefix: "/27", gateway: "", dhcpStart: "", dhcpEnd: "", hosts: "30", purpose: "" },
    ]);
  }

  function removeVlan(id: string) {
    setVlans(vs => vs.filter(v => v.id !== id));
  }

  const totalUsable = vlans.reduce((s, v) => s + (parseInt(v.hosts) || 0), 0);
  const addressSpaceUsed = Math.round((totalUsable / 254) * 100);

  const validationIssues: string[] = [];
  if (vlans.some(v => !v.vlanId)) validationIssues.push("All VLANs must have an ID");
  if (vlans.some(v => !v.name)) validationIssues.push("All VLANs must have a name");
  if (vlans.some(v => !v.subnet)) validationIssues.push("All VLANs must have a subnet address");
  if (vlans.some(v => !v.gateway)) validationIssues.push("All VLANs must have a gateway");
  if (!texts.routing) validationIssues.push("Routing strategy is required");
  if (!texts.security) validationIssues.push("Security zone plan is required");

  return (
    <div className="p-6 space-y-5">
      <div className="border-b border-border pb-4">
        <p className="text-muted-foreground text-xs font-mono tracking-widest uppercase">EDMAPRA NRE // NETWORK DESIGN STUDIO</p>
        <h1
          style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.75rem", letterSpacing: "0.04em" }}
          className="text-foreground mt-1"
        >
          Network Design Studio
        </h1>
        <p className="text-muted-foreground text-sm font-mono mt-0.5">
          Design before you configure — architecture thinking assessed here
        </p>
      </div>

      {/* Scenario brief */}
      <div className="bg-card border border-border">
        <button
          onClick={() => setExpandedReq(e => !e)}
          className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-secondary/40 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Info size={14} className="text-primary" />
            <h2
              style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }}
              className="text-xs uppercase tracking-widest text-foreground"
            >
              Design Brief &amp; Requirements
            </h2>
          </div>
          {expandedReq ? <ChevronUp size={13} className="text-muted-foreground" /> : <ChevronDown size={13} className="text-muted-foreground" />}
        </button>
        {expandedReq && (
          <div className="px-4 pb-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <p className="text-foreground text-sm font-mono leading-relaxed">{scenario.brief}</p>
              <div className="mt-3 flex items-center gap-3">
                <span className="text-muted-foreground text-xs font-mono">Address Block:</span>
                <span className="text-primary font-mono text-xs px-2 py-0.5 bg-primary/10 border border-primary/30">{scenario.block}</span>
              </div>
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-mono uppercase tracking-widest mb-2">Design Requirements</p>
              <ul className="space-y-1.5">
                {scenario.requirements.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs font-mono text-foreground">
                    <span className="text-primary flex-shrink-0">{String(i + 1).padStart(2, "0")}.</span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Address space meter */}
      <div className="bg-card border border-border px-4 py-3 flex items-center gap-4">
        <span className="text-muted-foreground text-xs font-mono uppercase tracking-widest flex-shrink-0">Address Utilization</span>
        <div className="flex-1 h-2 bg-secondary">
          <div
            className={`h-full transition-all ${addressSpaceUsed > 95 ? "bg-destructive" : addressSpaceUsed > 80 ? "bg-amber-400" : "bg-primary"}`}
            style={{ width: `${Math.min(addressSpaceUsed, 100)}%` }}
          />
        </div>
        <span className={`text-xs font-mono flex-shrink-0 ${addressSpaceUsed > 95 ? "text-destructive" : "text-muted-foreground"}`}>
          {totalUsable}/254 usable ({addressSpaceUsed}%)
        </span>
      </div>

      {/* VLAN Table */}
      <div className="bg-card border border-border">
        <div className="border-b border-border px-4 py-3 flex items-center justify-between">
          <h2
            style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }}
            className="text-xs uppercase tracking-widest text-foreground"
          >
            VLAN &amp; IP Addressing Table
          </h2>
          <button
            onClick={addVlan}
            className="flex items-center gap-1.5 text-xs font-mono text-primary border border-primary/30 px-3 py-1.5 hover:bg-primary/10 transition-colors"
          >
            <Plus size={11} /> Add VLAN
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full font-mono text-xs">
            <thead>
              <tr className="border-b border-border">
                {["VLAN ID", "Name", "Network Address", "Prefix", "Gateway", "DHCP Start", "DHCP End", "Usable Hosts", "Purpose", ""].map(h => (
                  <th key={h} className="text-left px-3 py-2.5 text-muted-foreground uppercase tracking-widest font-normal whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {vlans.map(v => (
                <tr key={v.id} className="hover:bg-secondary/30 transition-colors group">
                  <td className="px-3 py-2">
                    <InputCell value={v.vlanId} onChange={val => updateVlan(v.id, "vlanId", val)} placeholder="10" />
                  </td>
                  <td className="px-3 py-2">
                    <InputCell value={v.name} onChange={val => updateVlan(v.id, "name", val)} placeholder="Administration" />
                  </td>
                  <td className="px-3 py-2">
                    <InputCell value={v.subnet} onChange={val => updateVlan(v.id, "subnet", val)} placeholder="192.168.50.0" />
                  </td>
                  <td className="px-3 py-2">
                    <select
                      value={v.prefix}
                      onChange={e => updateVlan(v.id, "prefix", e.target.value)}
                      className="bg-transparent text-foreground text-xs font-mono outline-none cursor-pointer"
                    >
                      {prefixOptions.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <InputCell value={v.gateway} onChange={val => updateVlan(v.id, "gateway", val)} placeholder=".1" />
                  </td>
                  <td className="px-3 py-2">
                    <InputCell value={v.dhcpStart} onChange={val => updateVlan(v.id, "dhcpStart", val)} placeholder=".10" />
                  </td>
                  <td className="px-3 py-2">
                    <InputCell value={v.dhcpEnd} onChange={val => updateVlan(v.id, "dhcpEnd", val)} placeholder=".62" />
                  </td>
                  <td className="px-3 py-2 text-accent">{v.hosts || hostCounts[v.prefix] || "—"}</td>
                  <td className="px-3 py-2 min-w-40">
                    <InputCell value={v.purpose} onChange={val => updateVlan(v.id, "purpose", val)} placeholder="Describe use..." />
                  </td>
                  <td className="px-3 py-2">
                    <button
                      onClick={() => removeVlan(v.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Text design fields */}
      <div className="bg-card border border-border">
        <div className="border-b border-border px-4 py-3">
          <h2
            style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }}
            className="text-xs uppercase tracking-widest text-foreground"
          >
            Design Documentation
          </h2>
        </div>
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {textSections.map(({ key, label, placeholder, rows }) => (
            <div key={key} className={rows > 2 ? "md:col-span-2" : ""}>
              <label className="block text-xs font-mono text-muted-foreground mb-1.5 uppercase tracking-widest">{label}</label>
              <textarea
                rows={rows}
                value={texts[key] || ""}
                onChange={e => { setTexts(t => ({ ...t, [key]: e.target.value })); setSaved(false); }}
                placeholder={placeholder}
                className="w-full bg-secondary border border-border text-foreground text-sm font-mono p-3 outline-none focus:border-primary/50 transition-colors placeholder:text-muted-foreground resize-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Topology upload placeholder */}
      <div className="bg-card border border-border">
        <div className="border-b border-border px-4 py-3">
          <h2
            style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "0.08em" }}
            className="text-xs uppercase tracking-widest text-foreground"
          >
            Topology Diagram
          </h2>
          <p className="text-muted-foreground text-xs font-mono mt-0.5">Upload your network diagram created in draw.io, Packet Tracer, or any diagramming tool</p>
        </div>
        <div className="p-4">
          <div className="border-2 border-dashed border-border hover:border-primary/30 transition-colors p-10 text-center">
            <Upload size={20} className="text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground text-sm font-mono">Drop topology diagram here or click to upload</p>
            <p className="text-muted-foreground text-xs font-mono mt-1">PNG, JPG, PDF, DRAWIO — max 20MB</p>
          </div>
        </div>
      </div>

      {/* Validation + Submit */}
      {showValidation && validationIssues.length > 0 && (
        <div className="border border-destructive/40 bg-destructive/5 p-4 space-y-1.5">
          <p className="text-destructive text-xs font-mono uppercase tracking-widest flex items-center gap-2">
            <AlertTriangle size={12} /> Submission Issues
          </p>
          {validationIssues.map((issue, i) => (
            <p key={i} className="text-destructive text-xs font-mono">• {issue}</p>
          ))}
        </div>
      )}

      {showValidation && validationIssues.length === 0 && (
        <div className="border border-accent/40 bg-accent/5 p-3 flex items-center gap-2">
          <CheckCircle size={14} className="text-accent" />
          <p className="text-accent text-xs font-mono">All required fields complete — ready to submit for mentor review.</p>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }}
          className="flex items-center gap-2 border border-border text-muted-foreground font-mono text-sm px-4 py-2.5 hover:border-primary/30 hover:text-foreground transition-colors"
        >
          <Save size={14} /> {saved ? "SAVED" : "SAVE DRAFT"}
        </button>
        <button
          onClick={() => setShowValidation(true)}
          className="flex-1 bg-primary text-primary-foreground font-mono text-sm py-2.5 hover:bg-primary/80 transition-colors flex items-center justify-center gap-2"
        >
          <Upload size={14} /> SUBMIT DESIGN FOR REVIEW
        </button>
        <button className="flex items-center gap-2 border border-border text-muted-foreground font-mono text-sm px-4 py-2.5 hover:border-primary/30 hover:text-foreground transition-colors">
          <Download size={14} /> EXPORT TABLE
        </button>
      </div>
    </div>
  );
}
