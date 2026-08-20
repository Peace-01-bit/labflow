import type { ReactNode } from "react";

export function Label({
  htmlFor,
  children,
  hint,
}: {
  htmlFor?: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 flex items-center justify-between text-xs font-medium text-muted"
    >
      <span>{children}</span>
      {hint && <span className="text-xs text-subtle">{hint}</span>}
    </label>
  );
}

export function Input({
  className = "",
  error,
  icon,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  error?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="relative">
      {icon && (
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted">
          {icon}
        </span>
      )}
      <input
        className={`h-10 w-full rounded-control border bg-surface px-3 text-sm text-text shadow-sm transition-colors placeholder:text-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:bg-surface-muted ${
          error
            ? "border-danger focus:border-danger focus:ring-danger/30"
            : "border-border-strong"
        } ${icon ? "pl-10" : ""} ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-1 text-xs text-danger">{error}</p>
      )}
    </div>
  );
}

export function Select({
  className = "",
  error,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  error?: string;
}) {
  return (
    <div>
      <select
        className={`h-10 w-full rounded-control border bg-surface px-3 text-sm text-text shadow-sm transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 ${
          error
            ? "border-danger focus:border-danger focus:ring-danger/30"
            : "border-border-strong"
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p className="mt-1 text-xs text-danger">{error}</p>
      )}
    </div>
  );
}
