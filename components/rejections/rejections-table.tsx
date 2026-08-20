"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableEmpty, Td, Th, THead, TRow } from "@/components/ui/table";
import { formatDateTime } from "@/lib/format";
import type { Sample } from "@/lib/types";

export function RejectionsTable({ samples }: { samples: Sample[] }) {
  const router = useRouter();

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
    <Card className="p-0">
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
          {samples.map((s) => (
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
          {samples.length === 0 && (
            <TableEmpty colSpan={6}>No rejected samples.</TableEmpty>
          )}
        </tbody>
      </Table>
    </Card>
  );
}