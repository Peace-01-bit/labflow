import { SamplesTable } from "@/components/samples/samples-table";
import { getSamples } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function SamplesPage() {
  const samples = await getSamples();
  return <SamplesTable samples={samples} />;
}