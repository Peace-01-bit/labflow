import { WEEKDAYS, weekdayOf } from "@/lib/format";
import {
  DEPARTMENTS,
  type Alerts,
  type DailyVolume,
  type Department,
  type DepartmentShare,
  type ReasonStat,
  type Reagent,
  type Sample,
} from "@/lib/types";

export interface Stats {
  received: number;
  completed: number;
  rejected: number;
  processing: number;
  avgTatMs: number | null;
}

export function getStats(samples: Sample[]): Stats {
  let completed = 0;
  let rejected = 0;
  let processing = 0;
  let tatSum = 0;
  let tatCount = 0;

  for (const s of samples) {
    if (s.status === "Completed") {
      completed++;
      if (s.completedAt) {
        tatSum += new Date(s.completedAt).getTime() - new Date(s.receivedAt).getTime();
        tatCount++;
      }
    } else if (s.status === "Rejected") {
      rejected++;
    } else {
      processing++;
    }
  }

  return {
    received: samples.length,
    completed,
    rejected,
    processing,
    avgTatMs: tatCount > 0 ? tatSum / tatCount : null,
  };
}

export function getDailyVolume(samples: Sample[]): DailyVolume[] {
  const counts = new Map<string, number>(WEEKDAYS.map((d) => [d, 0]));
  for (const s of samples) {
    const day = weekdayOf(s.receivedAt);
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return WEEKDAYS.map((day) => ({ day, count: counts.get(day) ?? 0 }));
}

export function getDepartmentShares(samples: Sample[]): DepartmentShare[] {
  const counts = new Map<Department, number>();
  for (const s of samples) {
    if (s.status !== "Completed") continue;
    counts.set(s.department, (counts.get(s.department) ?? 0) + 1);
  }
  const total = samples.filter((s) => s.status === "Completed").length || 1;
  return DEPARTMENTS.map((department) => ({
    department,
    count: counts.get(department) ?? 0,
    percent: ((counts.get(department) ?? 0) / total) * 100,
  }));
}

export function getRejectionStats(samples: Sample[]): {
  byReason: ReasonStat[];
  overallRate: number;
} {
  const rejected = samples.filter((s) => s.status === "Rejected");
  const counts = new Map<string, number>();
  for (const s of rejected) {
    const reason = s.rejectionReason?.trim() || "Unspecified";
    counts.set(reason, (counts.get(reason) ?? 0) + 1);
  }
  const total = rejected.length || 1;
  const byReason = [...counts.entries()]
    .map(([reason, count]) => ({
      reason,
      count,
      percent: (count / total) * 100,
    }))
    .sort((a, b) => b.count - a.count);

  return {
    byReason,
    overallRate: samples.length > 0 ? (rejected.length / samples.length) * 100 : 0,
  };
}

const DAYS_MS = 86_400_000;
const EXPIRY_WINDOW_MS = 30 * DAYS_MS;

export function reagentStatus(r: Reagent): "Low Stock" | "Near Expiry" | "In Stock" {
  if (r.quantity < r.minStock) return "Low Stock";
  const expiry = new Date(r.expiryDate + "T00:00:00").getTime();
  if (expiry - Date.now() <= EXPIRY_WINDOW_MS) return "Near Expiry";
  return "In Stock";
}

export function getAlerts(samples: Sample[], reagents: Reagent[]): Alerts {
  const lowStock = reagents.filter((r) => r.quantity < r.minStock);
  const nearExpiry = reagents.filter(
    (r) =>
      r.quantity >= r.minStock &&
      new Date(r.expiryDate + "T00:00:00").getTime() - Date.now() <= EXPIRY_WINDOW_MS
  );

  const { byReason, overallRate } = getRejectionStats(samples);
  const topRejectionReason =
    byReason.length > 0
      ? { reason: byReason[0].reason, count: byReason[0].count }
      : null;

  return {
    lowStock,
    nearExpiry,
    topRejectionReason,
    overallRejectionRate: overallRate,
  };
}