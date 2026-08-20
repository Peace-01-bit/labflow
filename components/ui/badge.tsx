type Tone = "sky" | "green" | "amber" | "red" | "slate";

const tones: Record<Tone, string> = {
  sky: "bg-primary-soft text-primary ring-primary/20",
  green: "bg-success-soft text-success ring-success/20",
  amber: "bg-warning-soft text-warning ring-warning/20",
  red: "bg-danger-soft text-danger ring-danger/20",
  slate: "bg-surface-muted text-muted ring-border",
};

export function Badge({
  tone = "slate",
  children,
  className = "",
}: {
  tone?: Tone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
