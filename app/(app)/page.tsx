import {
  CheckCircleIcon,
  ClockIcon,
  FlaskIcon,
  HourglassIcon,
  XCircleIcon,
} from "@/components/icons";
import { AlertsPanel } from "@/components/dashboard/alerts-panel";
import { DepartmentDonut } from "@/components/dashboard/department-donut";
import { SampleVolumeChart } from "@/components/dashboard/sample-volume-chart";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import {
  getAlerts,
  getDailyVolume,
  getDepartmentShares,
  getStats,
} from "@/lib/analytics";
import { getReagents, getSamples } from "@/lib/db";
import { formatPercent, formatTat } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const samples = await getSamples();
  const reagents = await getReagents();
  const stats = getStats(samples);
  const dailyVolume = getDailyVolume(samples);
  const deptShares = getDepartmentShares(samples);
  const alerts = getAlerts(samples, reagents);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={today}
        action={
          <Badge tone="sky">
            {stats.processing} in progress · {stats.received} received this week
          </Badge>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Samples Received"
          value={stats.received}
          hint="this week"
          icon={<FlaskIcon className="h-5 w-5" />}
          accent="sky"
        />
        <StatCard
          label="Completed Tests"
          value={stats.completed}
          hint="this week"
          icon={<CheckCircleIcon className="h-5 w-5" />}
          accent="green"
        />
        <StatCard
          label="In Progress"
          value={stats.processing}
          hint="awaiting results"
          icon={<HourglassIcon className="h-5 w-5" />}
          accent="amber"
        />
        <StatCard
          label="Rejected Samples"
          value={stats.rejected}
          hint={`${formatPercent(alerts.overallRejectionRate)} rejection rate`}
          icon={<XCircleIcon className="h-5 w-5" />}
          accent="red"
        />
        <StatCard
          label="Avg Turnaround"
          value={formatTat(stats.avgTatMs)}
          hint="per completed test"
          icon={<ClockIcon className="h-5 w-5" />}
          accent="sky"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          title="Sample Volume"
          subtitle="Tests received per day this week"
          className="lg:col-span-2"
        >
          <SampleVolumeChart data={dailyVolume} />
        </Card>

        <Card
          title="Tests by Department"
          subtitle="Share of completed tests"
        >
          <DepartmentDonut data={deptShares} />
        </Card>
      </div>

      <AlertsPanel alerts={alerts} />
    </div>
  );
}