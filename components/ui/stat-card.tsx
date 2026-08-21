import type { ReactNode } from "react";

type Accent = "sky" | "red" | "amber" | "green";
type Trend = "up" | "down" | "neutral";

const accents: Record<Accent, string> = {
  sky: "bg-primary-faint text-primary ring-primary/10",
  red: "bg-danger-faint text-danger ring-danger/10",
  amber: "bg-warning-faint text-warning ring-warning/10",
  green: "bg-success-faint text-success ring-success/10",
};

const trendIcons: Record<Trend, string> = {
  up: "↑",
  down: "↓",
  neutral: "→",
};

const trendColors: Record<Trend, string> = {
  up: "text-success",
  down: "text-danger",
  neutral: "text-muted",
};

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = "sky",
  trend,
  trendValue,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon: ReactNode;
  accent?: Accent;
  trend?: Trend;
  trendValue?: string;
}) {
  return (
    <div className="rounded-card border border-border bg-surface p-4 shadow-card transition-shadow hover:shadow-md sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium uppercase tracking-wide text-muted">
            {label}
          </p>
          <p className="mt-1.5 sm:mt-2 text-xl sm:text-2xl font-bold text-text">{value}</p>
          <div className="mt-1 flex items-center gap-2">
            {hint && <p className="text-xs text-muted">{hint}</p>}
            {trend && trendValue && (
              <span className={`text-xs font-medium ${trendColors[trend]}`}>
                {trendIcons[trend]} {trendValue}
              </span>
            )}
          </div>
        </div>
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset sm:h-10 sm:w-10 ${accents[accent]}`}
        >
          {icon}
        </span>
      </div>
    </div>
  );
}
