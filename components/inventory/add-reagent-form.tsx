"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";

export function AddReagentForm({
  onClose,
}: {
  onClose: () => void;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const payload = {
      reagent: String(fd.get("reagent") ?? "").trim(),
      brand: String(fd.get("brand") ?? "").trim(),
      quantity: Number(fd.get("quantity")),
      minStock: Number(fd.get("minStock")),
      expiryDate: String(fd.get("expiryDate") ?? ""),
    };

    if (
      !payload.reagent ||
      !payload.brand ||
      !payload.expiryDate ||
      Number.isNaN(payload.quantity) ||
      Number.isNaN(payload.minStock)
    ) {
      setError("Please fill in all fields with valid values.");
      setSaving(false);
      return;
    }

    try {
      const res = await fetch("/api/reagents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to save reagent.");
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
          <Label htmlFor="reagent">Reagent</Label>
          <Input
            id="reagent"
            name="reagent"
            placeholder="e.g. CBC Diluent"
            required
            autoFocus
          />
        </div>
        <div>
          <Label htmlFor="brand">Brand</Label>
          <Input id="brand" name="brand" placeholder="e.g. Sysmex" required />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="quantity">Quantity</Label>
          <Input
            id="quantity"
            name="quantity"
            type="number"
            min={0}
            step="any"
            placeholder="0"
            required
          />
        </div>
        <div>
          <Label htmlFor="minStock">Min. stock</Label>
          <Input
            id="minStock"
            name="minStock"
            type="number"
            min={0}
            step="any"
            placeholder="0"
            required
          />
        </div>
        <div>
          <Label htmlFor="expiryDate">Expiry date</Label>
          <Input id="expiryDate" name="expiryDate" type="date" required />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Add Reagent"}
        </Button>
      </div>
    </form>
  );
}