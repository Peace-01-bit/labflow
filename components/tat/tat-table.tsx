"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircleIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { Table, TableEmpty, Td, Th, THead, TRow } from "@/components/ui/table";
import { formatDateTime, formatDuration } from "@/lib/format";
import type { Sample } from "@/lib/types";

export function TatTable({ samples }: { samples: Sample[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const matchesQuery = (sample: Sample) =>
    [sample.sampleId, sample.test, sample.department].some((value) =>
      value.toLowerCase().includes(normalizedQuery)
    );

  const completed = samples.filter((s) => s.status === "Completed" && matchesQuery(s));
  const processing = samples.filter((s) => s.status === "Processing" && matchesQuery(s));

  async function markCompleted(sample: Sample) {
    const res = await fetch(`/api/samples/${sample.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Completed" }),
    });
    router.refresh();
    if (!res.ok) {
      const data = await res.json();
      window.alert(data.error ?? "Failed to update sample.");
    }
  }

  return (
    <div className="space-y-6">
      <Input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by sample ID, test, or department"
        aria-label="Search turnaround time"
      />
      {processing.length > 0 && (
        <Card
          title="In Progress"
          subtitle="Mark completed to record the turnaround time"
        >
          <ul className="space-y-2">
            {processing.map((s) => (
              <li
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-warning-soft bg-warning-faint px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Badge tone="amber">Processing</Badge>
                  <span className="truncate font-medium text-text">
                    {s.sampleId}
                  </span>
                  <span className="truncate text-sm text-muted">{s.test}</span>
                  <span className="hidden text-xs text-subtle sm:inline">
                    received {formatDateTime(s.receivedAt)}
                  </span>
                </div>
                <Button size="sm" onClick={() => markCompleted(s)}>
                  <CheckCircleIcon className="h-4 w-4" />
                  Mark completed
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card title="Completed Tests" subtitle="Received → completed time and TAT">
        <Table>
          <THead>
            <Th>Sample ID</Th>
            <Th>Test</Th>
            <Th>Department</Th>
            <Th>Received</Th>
            <Th>Completed</Th>
            <Th>TAT</Th>
          </THead>
          <tbody>
            {completed.map((s) => (
              <TRow key={s.id}>
                <Td className="font-medium text-text">{s.sampleId}</Td>
                <Td className="text-muted">{s.test}</Td>
                <Td>
                  <Badge tone="sky">{s.department}</Badge>
                </Td>
                <Td className="text-muted">{formatDateTime(s.receivedAt)}</Td>
                <Td className="text-muted">
                  {s.completedAt ? formatDateTime(s.completedAt) : "—"}
                </Td>
                <Td className="font-semibold text-primary">
                  {s.completedAt
                    ? formatDuration(s.receivedAt, s.completedAt)
                    : "—"}
                </Td>
              </TRow>
            ))}
            {completed.length === 0 && (
              <TableEmpty colSpan={6}>
                {samples.some((sample) => sample.status === "Completed")
                  ? "No matching completed tests found."
                  : "No completed tests yet."}
              </TableEmpty>
            )}
          </tbody>
        </Table>
      </Card>
    </div>
  );
}
