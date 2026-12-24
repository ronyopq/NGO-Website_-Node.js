import { createHash } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "saf_admin";

export function adminPassword(): string {
  return process.env.ADMIN_PASSWORD ?? "saf-admin-2026";
}

export function adminToken(): string {
  return createHash("sha256")
    .update(`${adminPassword()}::saf-partner-portal`)
    .digest("hex")
    .slice(0, 32);
}

export function checkPassword(candidate: string): boolean {
  return candidate === adminPassword();
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return store.get(ADMIN_COOKIE)?.value === adminToken();
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 160);
}

export function isEmail(value: unknown): value is string {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value.trim());
}

export function asText(value: unknown, max = 5000): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
