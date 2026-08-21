import type { ReactNode } from "react";

type Variant = "default" | "elevated" | "outlined";

const variants: Record<Variant, string> = {
  default: "border border-border bg-surface shadow-card",
  elevated: "border border-border bg-surface shadow-elevated",
  outlined: "border-2 border-border-strong bg-transparent",
};

export function Card({
  title,
  subtitle,
  action,
  children,
  className = "",
  variant = "default",
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  variant?: Variant;
}) {
  return (
    <section
      className={`rounded-card ${variants[variant]} ${className}`}
    >
      {(title || action) && (
        <div className="mb-4 flex items-start justify-between gap-3 px-4 py-4 sm:px-6 sm:pt-5">
          <div>
            {title && (
              <h2 className="text-sm font-semibold text-text">{title}</h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-muted">{subtitle}</p>
            )}
          </div>
          {action}
        </div>
      )}
      <div className="px-4 pb-4 sm:px-6 sm:pb-6">
        {children}
      </div>
    </section>
  );
}