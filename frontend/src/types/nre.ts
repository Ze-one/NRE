import type { LucideIcon } from "lucide-react";

export type Role = "trainee" | "mentor" | "admin";
export type LabStatus = "not_started" | "launching" | "running" | "validation_failed" | "submitted" | "destroyed";
export type CheckStatus = "pending" | "passed" | "failed" | "warning";

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  badge?: string;
}

export interface Week {
  id: number;
  title: string;
  status: "Unlocked" | "Locked";
  progress: number;
  difficulty: string;
  estimated: string;
  skills: string[];
  unlockRequirement?: string;
}

export interface Section {
  type: string;
  title: string;
  status: "available" | "completed" | "locked" | "under_review";
  weight: number;
}

export interface ValidationCheck {
  name: string;
  category: string;
  status: CheckStatus;
  feedback: string;
  points: number;
}
