import { RejectionChart } from "@/components/charts/rejection-chart";
import { RejectionsTable } from "@/components/rejections/rejections-table";
import { AddRejectedSampleModal } from "@/components/rejections/add-rejected-sample-modal";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { XCircleIcon, PlusIcon } from "@/components/icons";
import { getRejectionStats } from "@/lib/analytics";
import { getSamples } from "@/lib/db";
import { formatPercent } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function RejectionsPage() {
  const samples = await getSamples();
  const rejected = samples.filter((s) => s.status === "Rejected");
  const { byReason, overallRate } = getRejectionStats(samples);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sample Rejection"
        description="Monitor rejected samples and identify problem areas."
        action={
          <AddRejectedSampleModal>
            <Button size="sm">
              <PlusIcon className="h-4 w-4" />
              Add Rejected Sample
            </Button>
          </AddRejectedSampleModal>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Rejection rate"
          value={formatPercent(overallRate)}
          hint="Share of all samples"
          icon={<XCircleIcon className="h-5 w-5" />}
          accent="red"
        />
        <StatCard
          label="Rejected samples"
          value={rejected.length}
          hint={`of ${samples.length} samples this week`}
          icon={<XCircleIcon className="h-5 w-5" />}
          accent="red"
        />
        <Card className="flex items-center gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Top reason
            </p>
            <p className="mt-0.5 truncate text-xl font-bold text-text">
              {byReason[0]?.reason ?? "—"}
            </p>
            {byReason[0] && (
              <p className="mt-0.5 text-xs text-muted">
                {byReason[0].count} occurrence{byReason[0].count === 1 ? "" : "s"}
              </p>
            )}
          </div>
        </Card>
      </div>

      <Card title="Rejections by Reason" subtitle="Count and share per reason">
        <RejectionChart data={byReason} />
      </Card>

      <RejectionsTable samples={rejected} />
    </div>
  );
}