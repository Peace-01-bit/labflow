export const DEPT_COLORS: Record<string, string> = {
  Chemistry: "#0ea5e9", // sky-500
  Hematology: "#ef4444", // red-500
  Histopathology: "#f59e0b", // amber-500
  Microbiology: "#10b981", // emerald-500
};

export function deptColor(department: string): string {
  return DEPT_COLORS[department] ?? "#94a3b8";
}

/** Shared SVG chart palette (design-system colors). */
export const CHART = {
  bar: "#0ea5e9", // primary bar (sky-500)
  barDanger: "#ef4444", // red-500
  grid: "#e2e8f0", // border
  axis: "#94a3b8", // subtle
  label: "#64748b", // muted
  value: "#0f172a", // text
  track: "#f1f5f9", // slate-100
} as const;