import { NextResponse } from "next/server";
import { deleteSample, getSamples, updateSample } from "@/lib/db";
import { STATUSES } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) {
    return NextResponse.json({ error: "Invalid sample id." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { status, completedAt, rejectionReason } = (body ?? {}) as Record<
    string,
    unknown
  >;

  if (status !== undefined) {
    if (typeof status !== "string" || !(STATUSES as readonly string[]).includes(status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }
    if (status === "Rejected" && typeof rejectionReason !== "string") {
      return NextResponse.json(
        { error: "A rejection reason is required for rejected samples." },
        { status: 400 }
      );
    }
  }
  if (completedAt !== undefined && typeof completedAt !== "string") {
    return NextResponse.json({ error: "Invalid completed time." }, { status: 400 });
  }
  if (rejectionReason !== undefined && typeof rejectionReason !== "string") {
    return NextResponse.json({ error: "Invalid rejection reason." }, { status: 400 });
  }

  const current = (await getSamples()).find((s) => s.id === numericId);
  if (!current) {
    return NextResponse.json({ error: "Sample not found." }, { status: 404 });
  }

  const nextStatus = status ?? current.status;
  const sample = await updateSample(numericId, {
    status: nextStatus as never,
    completedAt:
      nextStatus === "Completed" && completedAt === undefined
        ? new Date().toISOString()
        : completedAt ?? current.completedAt,
    rejectionReason:
      rejectionReason !== undefined ? rejectionReason : current.rejectionReason,
  });

  return NextResponse.json({ sample });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) {
    return NextResponse.json({ error: "Invalid sample id." }, { status: 400 });
  }

  const ok = await deleteSample(numericId);
  if (!ok) {
    return NextResponse.json({ error: "Sample not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}