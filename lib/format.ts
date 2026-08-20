export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDate(isoDate: string): string {
  const d = new Date(isoDate + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatTat(durationMs: number | null): string {
  if (durationMs == null) return "—";
  const totalMinutes = Math.round(durationMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  return `${hours}h ${minutes}m`;
}

export function formatDuration(receivedAt: string, completedAt: string): string {
  return formatTat(new Date(completedAt).getTime() - new Date(receivedAt).getTime());
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function weekdayOf(iso: string): string {
  const idx = (new Date(iso).getDay() + 6) % 7;
  return WEEKDAYS[idx];
}