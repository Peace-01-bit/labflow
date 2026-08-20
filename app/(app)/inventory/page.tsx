import { InventoryTable } from "@/components/inventory/inventory-table";
import { getReagents } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  const reagents = await getReagents();
  return <InventoryTable reagents={reagents} />;
}