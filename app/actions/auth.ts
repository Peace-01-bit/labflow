"use server";

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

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

  if (!name || !rank || !email || !password) {
    return { error: "All fields are required." };
  }
  if (!EMAIL_RE.test(email)) {
    return { error: "Please enter a valid email address." };
  }
  if (password.length < 6) {
    return { error: "Password must be at least 6 characters long." };
  }

  const res: any = await auth.api.signUpEmail({
    body: {
      name,
      email,
      password,
      rank,
    },
    headers: await headers(),
  });

  if (res?.error) {
    return { error: res.error.message ?? "Registration failed." };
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

  const res: any = await auth.api.signInEmail({
    body: {
      email,
      password,
    },
    headers: await headers(),
  });

  if (res?.error) {
    return { error: res.error.message ?? "Invalid email or password." };
  }

  redirect("/");
}

export async function logout(): Promise<void> {
  await auth.api.signOut({
    headers: await headers(),
  });
  redirect("/login");
}
