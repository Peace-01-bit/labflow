"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { DEPARTMENTS, STATUSES } from "@/lib/types";

export function AddSampleForm({
  onClose,
}: {
  onClose: () => void;
}) {
  const router = useRouter();
  const [status, setStatus] = useState("Processing");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const receivedRaw = String(fd.get("receivedAt") ?? "");

    if (!receivedRaw) {
      setError("Received time is required.");
      setSaving(false);
      return;
    }

    const payload = {
      sampleId: String(fd.get("sampleId") ?? "").trim(),
      test: String(fd.get("test") ?? "").trim(),
      department: String(fd.get("department") ?? ""),
      receivedAt: new Date(receivedRaw).toISOString(),
      status: String(fd.get("status") ?? "Processing"),
      rejectionReason:
        status === "Rejected" ? String(fd.get("rejectionReason") ?? "").trim() : null,
    };

    try {
      const res = await fetch("/api/samples", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to save sample.");
        setSaving(false);
        return;
      }
      router.refresh();
      onClose();
    } catch {
      setError("Network error while saving.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <FormAlert>{error}</FormAlert>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="sampleId">Sample ID</Label>
          <Input
            id="sampleId"
            name="sampleId"
            placeholder="e.g. S-1023"
            required
            autoFocus
          />
        </div>
        <div>
          <Label htmlFor="department">Department</Label>
          <Select id="department" name="department" defaultValue="Chemistry" required>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="test">Test</Label>
        <Input id="test" name="test" placeholder="e.g. Fasting Blood Sugar" required />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="receivedAt">Received time</Label>
          <Input id="receivedAt" name="receivedAt" type="datetime-local" required />
        </div>
        <div>
          <Label htmlFor="status">Status</Label>
          <Select
            id="status"
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            required
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {status === "Rejected" && (
        <div>
          <Label htmlFor="rejectionReason">Rejection reason</Label>
          <Input
            id="rejectionReason"
            name="rejectionReason"
            placeholder="e.g. Clotted sample"
            required
          />
        </div>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save Sample"}
        </Button>
      </div>
    </form>
  );
}