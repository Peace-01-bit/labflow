import { TatSummary } from "@/components/tat/tat-summary";
import { TatTable } from "@/components/tat/tat-table";
import { PageHeader } from "@/components/ui/page-header";
import { getSamples } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function TatPage() {
  const samples = await getSamples();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Turnaround Time"
        description="Track how quickly tests move from receipt to completion."
      />
      <TatSummary samples={samples} />
      <TatTable samples={samples} />
    </div>
  );
}