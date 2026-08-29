"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { Table, TableEmpty, Td, Th, THead, TRow } from "@/components/ui/table";
import { formatDateTime } from "@/lib/format";
import type { Sample } from "@/lib/types";

export function RejectionsTable({ samples }: { samples: Sample[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const filteredSamples = samples.filter((sample) =>
    [sample.sampleId, sample.test, sample.department, sample.rejectionReason ?? ""].some((value) =>
      value.toLowerCase().includes(normalizedQuery)
    )
  );

  async function removeRejection(sample: Sample) {
    if (!window.confirm(`Delete rejected sample ${sample.sampleId}?`)) return;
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
    <Card className="space-y-4">
      <Input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by sample ID, test, department, or reason"
        aria-label="Search rejected samples"
      />
      <Table minWidth="680px">
        <THead>
          <Th>Sample ID</Th>
          <Th>Test</Th>
          <Th>Department</Th>
          <Th>Received</Th>
          <Th>Reason for Rejection</Th>
          <Th>Action</Th>
        </THead>
        <tbody>
          {filteredSamples.map((s) => (
            <TRow key={s.id}>
              <Td className="font-medium text-text">{s.sampleId}</Td>
              <Td className="text-muted">{s.test}</Td>
              <Td className="text-muted">{s.department}</Td>
              <Td className="text-muted">{formatDateTime(s.receivedAt)}</Td>
              <Td>
                <span className="inline-flex items-center gap-1.5 text-danger">
                  <span className="h-1.5 w-1.5 rounded-full bg-danger" />
                  {s.rejectionReason}
                </span>
              </Td>
              <Td>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-danger hover:bg-danger-faint hover:text-danger-hover"
                  onClick={() => removeRejection(s)}
                >
                  Delete
                </Button>
              </Td>
            </TRow>
          ))}
          {filteredSamples.length === 0 && (
            <TableEmpty colSpan={6}>
              {samples.length === 0 ? "No rejected samples." : "No matching rejected samples found."}
            </TableEmpty>
          )}
        </tbody>
      </Table>
    </Card>
  );
}
