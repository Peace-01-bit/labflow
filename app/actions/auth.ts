"use server";

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

export interface AuthResult {
  error?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function register(
  _prev: AuthResult,
  formData: FormData
): Promise<AuthResult> {
  const name = String(formData.get("name") ?? "").trim();
  const rank = String(formData.get("rank") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const adminKey = String(formData.get("adminKey") ?? "");

  if (!name || !rank || !email || !password) {
    return { error: "All fields are required." };
  }
  if (!EMAIL_RE.test(email)) {
    return { error: "Please enter a valid email address." };
  }
  if (password.length < 6) {
    return { error: "Password must be at least 6 characters long." };
  }
  if (adminKey && adminKey !== process.env.ADMIN_REGISTRATION_KEY) {
    return { error: "The admin setup key is invalid." };
  }

  try {
    const result = await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        rank,
      },
      headers: await headers(),
    });

    if (adminKey) {
      await prisma.user.update({
        where: { id: result.user.id },
        data: { role: "admin" },
      });
    }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Registration failed.",
    };
  }

  redirect("/");
}

export async function login(
  _prev: AuthResult,
  formData: FormData
): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Please enter your email and password." };
  }

  try {
    await auth.api.signInEmail({
      body: {
        email,
        password,
      },
      headers: await headers(),
    });
  } catch {
    return { error: "Invalid email or password." };
  }

  redirect("/");
}

export async function logout(): Promise<void> {
  await auth.api.signOut({
    headers: await headers(),
  });
  redirect("/login");
}
