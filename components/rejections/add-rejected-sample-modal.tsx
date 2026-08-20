"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Label, Input, Select } from "@/components/ui/field";
import { DEPARTMENTS, type Department } from "@/lib/types";
import type { ReactNode } from "react";

export function AddRejectedSampleModal({
  children,
  onAdded,
}: {
  children: ReactNode;
  onAdded?: () => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [sampleId, setSampleId] = useState("");
  const [test, setTest] = useState("");
  const [department, setDepartment] = useState<Department>(DEPARTMENTS[0]);
  const [receivedAt, setReceivedAt] = useState(
    new Date().toISOString().slice(0, 16)
  );
  const [rejectionReason, setRejectionReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/samples", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sampleId,
        test,
        department,
        receivedAt,
        status: "Rejected",
        rejectionReason,
      }),
    });

    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Failed to add rejected sample.");
      return;
    }

    onAdded?.();
    router.refresh();
    setOpen(false);
    setSampleId("");
    setTest("");
    setDepartment(DEPARTMENTS[0]);
    setReceivedAt(new Date().toISOString().slice(0, 16));
    setRejectionReason("");
  }

  return (
    <>
      <span onClick={() => setOpen(true)}>{children}</span>
      <Modal open={open} onClose={() => setOpen(false)} title="Add Rejected Sample">
        <form onSubmit={submit} className="space-y-4">
          {error && (
            <p className="text-sm text-danger">{error}</p>
          )}
          <div>
            <Label htmlFor="sampleId">Sample ID</Label>
            <Input
              id="sampleId"
              value={sampleId}
              onChange={(e) => setSampleId(e.target.value)}
              placeholder="e.g. S-1023"
              required
            />
          </div>
          <div>
            <Label htmlFor="test">Test</Label>
            <Input
              id="test"
              value={test}
              onChange={(e) => setTest(e.target.value)}
              placeholder="e.g. Liver Function Test"
              required
            />
          </div>
          <div>
            <Label htmlFor="department">Department</Label>
            <Select
              id="department"
              value={department}
              onChange={(e) => setDepartment(e.target.value as Department)}
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="receivedAt">Received At</Label>
            <Input
              id="receivedAt"
              type="datetime-local"
              value={receivedAt}
              onChange={(e) => setReceivedAt(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="rejectionReason">Rejection Reason</Label>
            <Input
              id="rejectionReason"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Clotted sample"
              required
            />
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              Add Rejected Sample
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}