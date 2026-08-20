"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BoxIcon } from "@/components/icons";
import { AddReagentForm } from "@/components/inventory/add-reagent-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { Table, TableEmpty, Td, Th, THead, TRow } from "@/components/ui/table";
import { reagentStatus } from "@/lib/analytics";
import { formatDate } from "@/lib/format";
import type { Reagent } from "@/lib/types";

function toneFor(
  status: "Low Stock" | "Near Expiry" | "In Stock"
): "red" | "amber" | "green" {
  switch (status) {
    case "Low Stock":
      return "red";
    case "Near Expiry":
      return "amber";
    default:
      return "green";
  }
}

export function InventoryTable({ reagents }: { reagents: Reagent[] }) {
  const router = useRouter();
  const [addOpen, setAddOpen] = useState(false);

  async function restock(reagent: Reagent) {
    const input = window.prompt(
      `New quantity for ${reagent.reagent}:`,
      String(reagent.quantity)
    );
    if (input == null) return;
    const quantity = Number(input);
    if (Number.isNaN(quantity) || quantity < 0) {
      window.alert("Please enter a valid non-negative quantity.");
      return;
    }
    const res = await fetch(`/api/reagents/${reagent.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    });
    router.refresh();
    if (!res.ok) {
      const data = await res.json();
      window.alert(data.error ?? "Failed to update reagent.");
    }
  }

  async function removeReagent(reagent: Reagent) {
    if (!window.confirm(`Delete ${reagent.reagent}?`)) return;
    const res = await fetch(`/api/reagents/${reagent.id}`, {
      method: "DELETE",
    });
    router.refresh();
    if (!res.ok) {
      const data = await res.json();
      window.alert(data.error ?? "Failed to delete reagent.");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Management"
        description="Monitor reagent stock levels and expiry dates."
        action={
          <Button onClick={() => setAddOpen(true)}>
            <BoxIcon className="h-4 w-4" />
            Add Reagent
          </Button>
        }
      />

      <Card className="p-0">
        <Table minWidth="760px">
          <THead>
            <Th>Reagent</Th>
            <Th>Brand</Th>
            <Th>Quantity</Th>
            <Th>Min. stock</Th>
            <Th>Expiry</Th>
            <Th>Status</Th>
            <Th>Action</Th>
          </THead>
          <tbody>
            {reagents.map((r) => {
              const status = reagentStatus(r);
              return (
                <TRow key={r.id}>
                  <Td className="font-medium text-text">{r.reagent}</Td>
                  <Td className="text-muted">{r.brand}</Td>
                  <Td className="font-semibold text-text">{r.quantity}</Td>
                  <Td className="text-muted">{r.minStock}</Td>
                  <Td className="text-muted">{formatDate(r.expiryDate)}</Td>
                  <Td>
                    <Badge tone={toneFor(status)}>{status}</Badge>
                  </Td>
                  <Td>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => restock(r)}
                      >
                        Restock
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-danger hover:bg-danger-faint hover:text-danger-hover"
                        onClick={() => removeReagent(r)}
                      >
                        Delete
                      </Button>
                    </div>
                  </Td>
                </TRow>
              );
            })}
            {reagents.length === 0 && (
              <TableEmpty colSpan={7}>
                No reagents in inventory yet.
              </TableEmpty>
            )}
          </tbody>
        </Table>
      </Card>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Reagent">
        <AddReagentForm onClose={() => setAddOpen(false)} />
      </Modal>
    </div>
  );
}