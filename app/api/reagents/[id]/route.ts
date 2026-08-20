import { NextResponse } from "next/server";
import { deleteReagent, updateReagent } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) {
    return NextResponse.json({ error: "Invalid reagent id." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { reagent, brand, quantity, minStock, expiryDate } = (body ?? {}) as Record<
    string,
    unknown
  >;

  if (reagent !== undefined && (typeof reagent !== "string" || !reagent.trim())) {
    return NextResponse.json({ error: "Invalid reagent name." }, { status: 400 });
  }
  if (brand !== undefined && (typeof brand !== "string" || !brand.trim())) {
    return NextResponse.json({ error: "Invalid brand." }, { status: 400 });
  }
  if (
    quantity !== undefined &&
    (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity < 0)
  ) {
    return NextResponse.json(
      { error: "Quantity must be a non-negative number." },
      { status: 400 }
    );
  }
  if (
    minStock !== undefined &&
    (typeof minStock !== "number" || !Number.isFinite(minStock) || minStock < 0)
  ) {
    return NextResponse.json(
      { error: "Minimum stock must be a non-negative number." },
      { status: 400 }
    );
  }
  if (
    expiryDate !== undefined &&
    (typeof expiryDate !== "string" || Number.isNaN(Date.parse(expiryDate)))
  ) {
    return NextResponse.json(
      { error: "A valid expiry date (YYYY-MM-DD) is required." },
      { status: 400 }
    );
  }

  const item = await updateReagent(numericId, {
    ...(reagent !== undefined ? { reagent: reagent.trim() } : {}),
    ...(brand !== undefined ? { brand: brand.trim() } : {}),
    ...(quantity !== undefined ? { quantity } : {}),
    ...(minStock !== undefined ? { minStock } : {}),
    ...(expiryDate !== undefined ? { expiryDate } : {}),
  });

  if (!item) {
    return NextResponse.json({ error: "Reagent not found." }, { status: 404 });
  }
  return NextResponse.json({ reagent: item });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) {
    return NextResponse.json({ error: "Invalid reagent id." }, { status: 400 });
  }

  const ok = await deleteReagent(numericId);
  if (!ok) {
    return NextResponse.json({ error: "Reagent not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}