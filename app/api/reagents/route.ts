import { NextResponse } from "next/server";
import { createReagent, getReagents } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const reagents = await getReagents();
  return NextResponse.json({ reagents });
}

export async function POST(request: Request) {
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

  if (typeof reagent !== "string" || !reagent.trim()) {
    return NextResponse.json({ error: "Reagent name is required." }, { status: 400 });
  }
  if (typeof brand !== "string" || !brand.trim()) {
    return NextResponse.json({ error: "Brand is required." }, { status: 400 });
  }
  if (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity < 0) {
    return NextResponse.json(
      { error: "Quantity must be a non-negative number." },
      { status: 400 }
    );
  }
  if (typeof minStock !== "number" || !Number.isFinite(minStock) || minStock < 0) {
    return NextResponse.json(
      { error: "Minimum stock must be a non-negative number." },
      { status: 400 }
    );
  }
  if (
    typeof expiryDate !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(expiryDate) ||
    Number.isNaN(Date.parse(expiryDate))
  ) {
    return NextResponse.json(
      { error: "A valid expiry date (YYYY-MM-DD) is required." },
      { status: 400 }
    );
  }

  try {
    const item = await createReagent({
      reagent: reagent.trim(),
      brand: brand.trim(),
      quantity,
      minStock,
      expiryDate,
    });
    return NextResponse.json({ reagent: item }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create reagent." }, { status: 500 });
  }
}
