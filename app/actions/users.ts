"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { createUser, deleteUser, getUserById, listUsers } from "@/lib/db";
import { hashPassword } from "@/lib/password";

export async function listUsersAction() {
  const current = await getCurrentUser();
  if (!current || current.role !== "admin") {
    throw new Error("Forbidden");
  }
  const users = await listUsers();
  return users;
}

export async function createUserAction(formData: FormData) {
  const current = await getCurrentUser();
  if (!current || current.role !== "admin") {
    throw new Error("Forbidden");
  }

  const name = String(formData.get("name") ?? "").trim();
  const rank = String(formData.get("rank") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "user");

  if (!name || !rank || !email || !password) {
    return { error: "All fields are required." };
  }

  await createUser({
    name,
    rank,
    email,
    passwordHash: await hashPassword(password),
    role: role === "admin" ? "admin" : "user",
  });

  redirect("/users");
}

export async function deleteUserAction(formData: FormData) {
  const current = await getCurrentUser();
  if (!current || current.role !== "admin") {
    throw new Error("Forbidden");
  }

  const id = String(formData.get("id"));
  if (!Number.isInteger(id)) {
    return { error: "Invalid user id." };
  }

  const target = await getUserById(id);
  if (!target) {
    return { error: "User not found." };
  }
  if (target.id === current.id) {
    return { error: "You cannot delete your own account." };
  }

  await deleteUser(id);
  redirect("/users");
}
