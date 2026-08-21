import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const rank = String(body.rank ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const adminKey = String(body.adminKey ?? "");

  if (!name || !rank || !email || !password) {
    return NextResponse.json({ error: "All fields are required." }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters long." }, { status: 400 });
  }
  if (adminKey && adminKey !== process.env.ADMIN_REGISTRATION_KEY) {
    return NextResponse.json({ error: "The admin setup key is invalid." }, { status: 400 });
  }

  try {
    const result = await auth.api.signUpEmail({
      body: { name, email, password, rank },
      headers: request.headers,
      asResponse: true,
    });

    const data = await result.json().catch(() => ({}));

    if (adminKey && data?.user?.id) {
      await prisma.user.update({
        where: { id: data.user.id },
        data: { role: "admin" },
      });
    }

    const user = await prisma.user.findFirst({
      where: { email },
      select: { id: true, name: true, email: true, rank: true, role: true, createdAt: true },
    });

    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Registration failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
