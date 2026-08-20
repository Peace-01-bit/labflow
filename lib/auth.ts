import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { prisma } from "./prisma";
import type { SafeUser, UserRole } from "./types";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  plugins: [nextCookies()],
  user: {
    additionalFields: {
      rank: {
        type: "string",
        required: false,
        input: true,
        returned: true,
      },
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false,
        returned: true,
      },
    },
  },
});

export type Session = typeof auth.$Infer.Session;

export async function getCurrentUser(): Promise<SafeUser | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user) return null;
  const user = session.user as Record<string, unknown>;
  const safeUser = {
    id: String(user.id),
    name: String(user.name ?? ""),
    rank: String(user.rank ?? ""),
    email: String(user.email),
    createdAt: String(user.createdAt ?? new Date().toISOString()),
    role: (user.role as UserRole) ?? "user",
  } satisfies SafeUser;
  return safeUser;
}

export async function createSession() {
  // Better Auth handles session creation automatically during sign-in.
}

export async function destroySession() {
  await auth.api.signOut({
    headers: await headers(),
  });
}

export function hasValidSessionCookie(value: string | undefined): boolean {
  return !!value;
}
