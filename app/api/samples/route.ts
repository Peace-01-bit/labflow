import { NextResponse } from "next/server";
import { createSample, getSamples } from "@/lib/db";
import { DEPARTMENTS, STATUSES } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const samples = await getSamples();
  return NextResponse.json({ samples });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { sampleId, test, department, receivedAt, status, rejectionReason } =
    (body ?? {}) as Record<string, unknown>;

  if (typeof sampleId !== "string" || !sampleId.trim()) {
    return NextResponse.json({ error: "Sample ID is required." }, { status: 400 });
  }
  if (typeof test !== "string" || !test.trim()) {
    return NextResponse.json({ error: "Test is required." }, { status: 400 });
  }
  if (typeof department !== "string" || !(DEPARTMENTS as readonly string[]).includes(department)) {
    return NextResponse.json({ error: "Invalid department." }, { status: 400 });
  }
  if (typeof receivedAt !== "string" || Number.isNaN(Date.parse(receivedAt))) {
    return NextResponse.json({ error: "A valid received time is required." }, { status: 400 });
  }
  if (typeof status !== "string" || !(STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }
  if (
    status === "Rejected" &&
    (typeof rejectionReason !== "string" || !rejectionReason.trim())
  ) {
    return NextResponse.json(
      { error: "A rejection reason is required for rejected samples." },
      { status: 400 }
    );
  }

  try {
    const sample = await createSample({
      sampleId: sampleId.trim(),
      test: test.trim(),
      department: department as never,
      receivedAt: new Date(receivedAt).toISOString(),
      status: status as never,
      completedAt:
        status === "Completed" ? new Date().toISOString() : null,
      rejectionReason:
        typeof rejectionReason === "string" && status === "Rejected"
          ? rejectionReason.trim()
          : null,
    });
    return NextResponse.json({ sample }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error && /UNIQUE/i.test(err.message)
        ? "A sample with this ID already exists."
        : "Failed to create sample.";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
