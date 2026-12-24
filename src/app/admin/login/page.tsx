import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/admin/auth";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Sign in — Admin", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await currentUser()) redirect("/admin");
  return <LoginForm />;
}
