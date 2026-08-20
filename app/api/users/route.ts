import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createUser } from "@/lib/db";
import { hashPassword } from "@/lib/password";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const current = await getCurrentUser();
  if (!current || current.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { name, rank, email, password, role } = (body ?? {}) as Record<string, unknown>;

  if (typeof name !== "string" || !name.trim()) {
    return NextResponse.json({ error: "Name is required." }, { status: 400 });
  }
  if (typeof rank !== "string" || !rank.trim()) {
    return NextResponse.json({ error: "Rank is required." }, { status: 400 });
  }
  if (typeof email !== "string" || !email.trim()) {
    return NextResponse.json({ error: "Email is required." }, { status: 400 });
  }
  if (typeof password !== "string" || password.length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
  }
  const allowedRoles = ["admin", "user"];
  if (typeof role !== "string" || !allowedRoles.includes(role)) {
    return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  }

  try {
    const user = await createUser({
      name: name.trim(),
      rank: rank.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: await hashPassword(password),
      role: role as "admin" | "user",
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error && /UNIQUE|duplicate/i.test(err.message)
        ? "A user with this email already exists."
        : "Failed to create user.";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
