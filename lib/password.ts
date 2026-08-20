import { hashPassword as _hashPassword, verifyPassword as _verifyPassword } from "better-auth/crypto";

export async function hashPassword(password: string): Promise<string> {
  return _hashPassword(password);
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  return _verifyPassword({ hash: stored, password });
}
