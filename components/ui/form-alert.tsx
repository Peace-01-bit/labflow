import type { ReactNode } from "react";

type Tone = "danger" | "warning" | "success" | "info";

const tones: Record<Tone, string> = {
  danger: "border-danger-soft bg-danger-faint text-danger",
  warning: "border-warning-soft bg-warning-faint text-warning",
  success: "border-success-soft bg-success-faint text-success",
  info: "border-info-soft bg-info-faint text-info",
};

export function FormAlert({
  tone = "danger",
  children,
}: {
  tone?: Tone;
  children: ReactNode;
}) {
  return (
    <div
      role="alert"
      className={`rounded-control border px-3 py-2 text-sm ${tones[tone]}`}
    >
      {children}
    </div>
  );
}
