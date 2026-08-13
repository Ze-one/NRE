import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  FileText,
  Gauge,
  HardDrive,
  Layers3,
  MessageSquare,
  Server,
  Settings,
  Terminal,
  Upload,
  Users,
} from "lucide-react";

import type { NavItem, Role, Section, ValidationCheck, Week } from "../types/nre";

export const roleNav: Record<Role, NavItem[]> = {
  trainee: [
    { label: "Dashboard", path: "/nre/trainee/dashboard", icon: Gauge },
    { label: "Scenario Library", path: "/nre/trainee/scenario-library", icon: BookOpen },
    { label: "My Attempts", path: "/nre/trainee/attempts", icon: Terminal },
    { label: "My Evidence", path: "/nre/trainee/evidence", icon: Upload, badge: "4" },
    { label: "Readiness Report", path: "/nre/trainee/readiness-report", icon: BarChart3 },
    { label: "Mentor Feedback", path: "/nre/trainee/mentor-feedback", icon: MessageSquare, badge: "1" },
  ],
  mentor: [
    { label: "Mentor Dashboard", path: "/nre/mentor/dashboard", icon: Gauge },
    { label: "Review Queue", path: "/nre/mentor/review-queue", icon: ClipboardCheck, badge: "7" },
    { label: "Trainee Attempts", path: "/nre/mentor/attempts/981", icon: Terminal },
    { label: "Evidence Review", path: "/nre/mentor/evidence/981", icon: FileText },
    { label: "Feedback History", path: "/nre/mentor/dashboard?panel=history", icon: MessageSquare },
    { label: "Readiness Reports", path: "/nre/mentor/readiness/42", icon: BarChart3 },
  ],
  admin: [
    { label: "Admin Dashboard", path: "/nre/admin/dashboard", icon: Gauge },
    { label: "Weekly Program Builder", path: "/nre/admin/weekly-program-builder", icon: Layers3 },
    { label: "Scenario Builder", path: "/nre/admin/scenario-builder", icon: BookOpen },
    { label: "Lab Templates", path: "/nre/admin/lab-templates", icon: HardDrive },
    { label: "Containerlab Manager", path: "/nre/admin/containerlab-manager", icon: Server },
    { label: "Validation Rules", path: "/nre/admin/validation-rules", icon: ClipboardCheck },
    { label: "Rubrics", path: "/nre/admin/rubrics", icon: FileText },
    { label: "Users & Mentors", path: "/nre/admin/users", icon: Users },
    { label: "Reports", path: "/nre/admin/reports", icon: BarChart3 },
    { label: "System Settings", path: "/nre/admin/settings", icon: Settings },
  ],
};

export const weeks: Week[] = [
  {
    id: 1,
    title: "Switching and Switchport Security",
    status: "Unlocked",
    progress: 38,
    difficulty: "Intermediate",
    estimated: "3-5 hours",
    skills: ["VLANs", "access ports", "trunking", "management VLAN", "SSH", "port security", "documentation"],
  },
  { id: 2, title: "Router-on-a-Stick, DHCP, and Inter-VLAN Routing", status: "Locked", progress: 0, difficulty: "Intermediate", estimated: "4-6 hours", skills: ["subinterfaces", "DHCP", "inter-VLAN routing"], unlockRequirement: "Complete Week 1" },
  { id: 3, title: "Static Routing, OSPF, and Branch Connectivity", status: "Locked", progress: 0, difficulty: "Intermediate", estimated: "4-6 hours", skills: ["static routes", "OSPF", "branch links"], unlockRequirement: "Complete Week 2" },
  { id: 4, title: "Network Services: DNS, NTP, NAT, and ACL Filtering", status: "Locked", progress: 0, difficulty: "Advanced", estimated: "5-7 hours", skills: ["DNS", "NTP", "NAT", "ACLs"], unlockRequirement: "Complete Week 3" },
  { id: 5, title: "Layer 2 Security, DHCP Snooping, and Rogue Device Control", status: "Locked", progress: 0, difficulty: "Advanced", estimated: "5-7 hours", skills: ["DHCP snooping", "DAI", "port security"], unlockRequirement: "Complete Week 4" },
  { id: 6, title: "Firewall Logic, DMZ, and Secure Service Exposure", status: "Locked", progress: 0, difficulty: "Advanced", estimated: "5-8 hours", skills: ["DMZ", "firewall policy", "service exposure"], unlockRequirement: "Complete Week 5" },
  { id: 7, title: "Enterprise Troubleshooting and Incident Response", status: "Locked", progress: 0, difficulty: "Advanced", estimated: "6-8 hours", skills: ["triage", "root cause", "incident notes"], unlockRequirement: "Complete Week 6" },
  { id: 8, title: "Capstone Network Operations and Final Defense", status: "Locked", progress: 0, difficulty: "Advanced", estimated: "8-10 hours", skills: ["design defense", "operations", "mentor panel"], unlockRequirement: "Complete Week 7" },
];

export const weekSections: Section[] = [
  { type: "scenario_brief", title: "Scenario Brief", status: "completed", weight: 8 },
  { type: "design_studio", title: "Design Studio", status: "completed", weight: 14 },
  { type: "configuration_workbench", title: "Configuration Workbench", status: "available", weight: 22 },
  { type: "troubleshooting_arena", title: "Troubleshooting Arena", status: "locked", weight: 16 },
  { type: "security_hardening", title: "Security & Hardening", status: "locked", weight: 14 },
  { type: "operations_report", title: "Operations Report", status: "locked", weight: 12 },
  { type: "evidence_submission", title: "Evidence Submission", status: "available", weight: 8 },
  { type: "mentor_feedback", title: "Mentor Feedback", status: "under_review", weight: 6 },
];

export const readiness = [
  { label: "Design Thinking", score: 58 },
  { label: "Configuration Accuracy", score: 44 },
  { label: "Troubleshooting Reasoning", score: 39 },
  { label: "Security Awareness", score: 47 },
  { label: "Documentation Quality", score: 54 },
  { label: "Operational Discipline", score: 41 },
  { label: "Verification Discipline", score: 36 },
  { label: "Professional Communication", score: 52 },
];

export const validationSeed: ValidationCheck[] = [
  { name: "VLAN 10 exists", category: "switching", status: "passed", feedback: "VLAN 10 detected.", points: 8 },
  { name: "VLAN 20 exists", category: "switching", status: "passed", feedback: "VLAN 20 detected.", points: 8 },
  { name: "VLAN 30 exists", category: "switching", status: "passed", feedback: "VLAN 30 detected.", points: 8 },
  { name: "VLAN 99 exists", category: "management", status: "passed", feedback: "Management VLAN detected.", points: 8 },
  { name: "Admin-PC assigned to VLAN 10", category: "access", status: "passed", feedback: "SW1 eth1 is access VLAN 10.", points: 8 },
  { name: "Tech-PC assigned to VLAN 20", category: "access", status: "passed", feedback: "SW1 eth2 is access VLAN 20.", points: 8 },
  { name: "Guest-PC assigned to VLAN 30", category: "access", status: "failed", feedback: "SW1 eth3 still reports VLAN 1.", points: 0 },
  { name: "Management IP reachable", category: "management", status: "passed", feedback: "Mgmt host reaches SW1 SVI.", points: 8 },
  { name: "SSH enabled", category: "security", status: "passed", feedback: "SSH version 2 enabled.", points: 8 },
  { name: "Telnet disabled", category: "security", status: "passed", feedback: "VTY only permits SSH.", points: 8 },
  { name: "Port security active", category: "security", status: "warning", feedback: "Port security enabled, max addresses not documented.", points: 4 },
  { name: "Guest isolation verified", category: "security", status: "failed", feedback: "Guest-PC can still reach the management IP.", points: 0 },
];

export const evidenceItems = [
  "Topology screenshot",
  "VLAN table",
  "IP addressing table",
  "show vlan brief output",
  "show interfaces status output",
  "show port-security output",
  "ping or validation result",
  "short configuration explanation",
];

export const apiRoutes = [
  "GET /api/nre/trainee/dashboard",
  "GET /api/nre/weeks",
  "GET /api/nre/weeks/:weekId",
  "GET /api/nre/weeks/:weekId/sections",
  "GET /api/nre/weeks/:weekId/progress",
  "POST /api/nre/weeks/:weekId/design/submit",
  "POST /api/nre/attempts",
  "POST /api/nre/attempts/:attemptId/launch",
  "GET /api/nre/attempts/:attemptId/status",
  "GET /api/nre/attempts/:attemptId/topology",
  "GET /api/nre/attempts/:attemptId/terminal",
  "POST /api/nre/attempts/:attemptId/validate",
  "POST /api/nre/attempts/:attemptId/evidence",
  "POST /api/nre/attempts/:attemptId/submit",
  "POST /api/nre/attempts/:attemptId/destroy",
  "GET /api/nre/trainee/readiness",
  "GET /api/nre/mentor/review-queue",
  "POST /api/nre/mentor/attempts/:attemptId/feedback",
  "GET /api/nre/admin/containerlab/templates",
  "POST /api/nre/admin/validation-rules",
];

export const databaseTables = [
  "nre_tracks",
  "nre_weeks",
  "nre_week_sections",
  "nre_lab_templates",
  "nre_attempts",
  "nre_section_progress",
  "nre_evidence",
  "nre_validation_results",
  "nre_operations_reports",
  "nre_mentor_feedback",
  "nre_readiness_scores",
  "nre_audit_logs",
];

export const serviceModules = [
  "nreAuthGuard",
  "nreWeekService",
  "nreScenarioService",
  "nreSectionProgressService",
  "nreAttemptService",
  "nreContainerlabService",
  "nreValidationService",
  "nreEvidenceService",
  "nreMentorReviewService",
  "nreReadinessScoringService",
  "nreUnlockService",
  "nreAuditLogService",
];
