import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/admin/auth";
import { getSetting } from "@/lib/admin/settings";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Log In", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await currentUser()) redirect("/admin");
  const identity = await getSetting("identity");
  return <LoginForm siteName={identity?.siteName ?? "SUSAG Foundation"} />;
}
