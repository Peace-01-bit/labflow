export const DEPARTMENTS = [
  "Chemistry",
  "Hematology",
  "Histopathology",
  "Microbiology",
] as const;

export type Department = (typeof DEPARTMENTS)[number];

export const STATUSES = ["Completed", "Processing", "Rejected"] as const;

export type SampleStatus = (typeof STATUSES)[number];

export const USER_ROLES = ["admin", "user"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export interface Sample {
  id: number;
  sampleId: string;
  test: string;
  department: Department;
  receivedAt: string;
  completedAt: string | null;
  status: SampleStatus;
  rejectionReason: string | null;
}

export interface Reagent {
  id: number;
  reagent: string;
  brand: string;
  quantity: number;
  minStock: number;
  expiryDate: string;
}

export interface User {
  id: number;
  name: string;
  rank: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  role: UserRole;
}

export type SafeUser = Omit<User, "passwordHash">;

export interface DailyVolume {
  day: string;
  count: number;
}

export interface DepartmentShare {
  department: Department;
  count: number;
  percent: number;
}

export interface ReasonStat {
  reason: string;
  count: number;
  percent: number;
}

export interface Alerts {
  lowStock: Reagent[];
  nearExpiry: Reagent[];
  topRejectionReason: { reason: string; count: number } | null;
  overallRejectionRate: number;
}

export type ReagentStatus = "Low Stock" | "Near Expiry" | "In Stock";