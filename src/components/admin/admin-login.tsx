"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogoMark } from "@/components/icons";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Login failed");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-950 px-6 py-16">
      <div className="w-full max-w-md rounded-[2rem] border border-brand-800 bg-brand-900/70 p-8 text-white backdrop-blur">
        <LogoMark className="h-12 w-12 text-brand-700" />
        <p className="mt-6 eyebrow text-lime-400">Partner portal</p>
        <h1 className="mt-3 font-display text-3xl leading-tight">Sign in to manage content</h1>
        <p className="mt-3 text-sm leading-relaxed text-brand-200">
          Publish field stories, review donation pledges, respond to enquiries and see the newsletter
          audience — all from one place.
        </p>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-brand-300"
            >
              Portal password
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-xl border border-brand-700 bg-brand-950/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-brand-400 focus:border-lime-400"
              placeholder="••••••••"
            />
          </div>
          {error ? <p className="text-sm text-red-400">{error}</p> : null}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-lime-400 px-6 py-3.5 text-sm font-bold text-brand-950 transition hover:bg-lime-300 disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Enter portal"}
          </button>
        </form>

        <p className="mt-6 rounded-xl border border-brand-800 bg-brand-950/50 p-4 text-xs leading-relaxed text-brand-300">
          Demo password: <strong className="text-lime-300">saf-admin-2026</strong>. Set the{" "}
          <code className="rounded bg-brand-800 px-1.5 py-0.5">ADMIN_PASSWORD</code> environment
          variable to change it.
        </p>
      </div>
    </div>
  );
}
