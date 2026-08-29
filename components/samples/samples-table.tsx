"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FlaskIcon } from "@/components/icons";
import { AddSampleForm } from "@/components/samples/add-sample-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/field";
import { Table, TableEmpty, Td, Th, THead, TRow } from "@/components/ui/table";
import { formatDateTime } from "@/lib/format";
import type { Sample } from "@/lib/types";

export function SamplesTable({ samples }: { samples: Sample[] }) {
  const router = useRouter();
  const [addOpen, setAddOpen] = useState(false);
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const filteredSamples = samples.filter((sample) =>
    [sample.sampleId, sample.test, sample.department, sample.status].some((value) =>
      value.toLowerCase().includes(normalizedQuery)
    )
  );

  async function changeStatus(sample: Sample, status: Sample["status"]) {
    if (status === sample.status) return;
    let rejectionReason = sample.rejectionReason;
    if (status === "Rejected") {
      const input = window.prompt(
        "Rejection reason:",
        sample.rejectionReason ?? ""
      );
      if (input == null) return;
      if (!input.trim()) {
        window.alert("A rejection reason is required.");
        router.refresh();
        return;
      }
      rejectionReason = input.trim();
    }
    const res = await fetch(`/api/samples/${sample.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, rejectionReason }),
    });
    router.refresh();
    if (!res.ok) {
      const data = await res.json();
      window.alert(data.error ?? "Failed to update sample.");
    }
  }

  async function removeSample(sample: Sample) {
    if (!window.confirm(`Delete sample ${sample.sampleId}?`)) return;
    const res = await fetch(`/api/samples/${sample.id}`, {
      method: "DELETE",
    });
    router.refresh();
    if (!res.ok) {
      const data = await res.json();
      window.alert(data.error ?? "Failed to delete sample.");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sample Management"
        description="Register samples and track their status."
        action={
          <Button onClick={() => setAddOpen(true)}>
            <FlaskIcon className="h-4 w-4" />
            Add Sample
          </Button>
        }
      />

      <Card className="space-y-4">
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by sample ID, test, department, or status"
          aria-label="Search samples"
        />
        <Table>
          <THead>
            <Th>Sample ID</Th>
            <Th>Test</Th>
            <Th>Department</Th>
            <Th>Received</Th>
            <Th>Status</Th>
            <Th>Action</Th>
          </THead>
          <tbody>
            {filteredSamples.map((sample) => (
              <TRow key={sample.id}>
                <Td className="font-medium text-text">{sample.sampleId}</Td>
                <Td className="text-muted">{sample.test}</Td>
                <Td>
                  <Badge tone="sky">{sample.department}</Badge>
                </Td>
                <Td className="text-muted">{formatDateTime(sample.receivedAt)}</Td>
                <Td>
                  <select
                    value={sample.status}
                    onChange={(e) =>
                      changeStatus(sample, e.target.value as Sample["status"])
                    }
                    className="h-8 rounded-control border border-border-strong bg-surface px-2 text-xs font-medium text-text focus:border-primary focus:outline-none"
                  >
                    {["Processing", "Completed", "Rejected"].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </Td>
                <Td>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-danger hover:bg-danger-faint hover:text-danger-hover"
                    onClick={() => removeSample(sample)}
                  >
                    Delete
                  </Button>
                </Td>
              </TRow>
            ))}
            {filteredSamples.length === 0 && (
              <TableEmpty colSpan={6}>
                {samples.length === 0 ? "No samples yet. Add your first sample." : "No matching samples found."}
              </TableEmpty>
            )}
          </tbody>
        </Table>
      </Card>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Sample">
        <AddSampleForm onClose={() => setAddOpen(false)} />
      </Modal>
    </div>
  );
}
