import { CheckCircleIcon, ClockIcon, FlaskIcon } from "@/components/icons";
import { StatCard } from "@/components/ui/stat-card";
import { getStats } from "@/lib/analytics";
import { formatTat } from "@/lib/format";
import type { Sample } from "@/lib/types";

function averageFor(samples: Sample[]): string {
  let sum = 0;
  let count = 0;
  for (const s of samples) {
    if (s.status === "Completed" && s.completedAt) {
      sum +=
        new Date(s.completedAt).getTime() - new Date(s.receivedAt).getTime();
      count++;
    }
  }
  return formatTat(count > 0 ? sum / count : null);
}

export function TatSummary({ samples }: { samples: Sample[] }) {
  const stats = getStats(samples);
  const avg = averageFor(samples);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard
        label="Average TAT"
        value={avg}
        hint="Mean receive-to-complete time"
        icon={<ClockIcon className="h-5 w-5" />}
      />
      <StatCard
        label="Completed tests"
        value={stats.completed}
        hint="Tests finished this week"
        icon={<CheckCircleIcon className="h-5 w-5" />}
        accent="green"
      />
      <StatCard
        label="Still processing"
        value={stats.processing}
        hint="Awaiting completion"
        icon={<FlaskIcon className="h-5 w-5" />}
        accent="amber"
      />
    </div>
  );
}