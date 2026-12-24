"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, {});

  return (
    <div className="grid min-h-screen place-items-center bg-brand-900 px-4 py-12 text-white">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-sm font-black text-brand-800">SAF</span>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em]">SUSAG Foundation Manager</p>
            <p className="text-xs text-white/60">Enterprise administration control centre</p>
          </div>
        </div>

        <form action={action} className="rounded-2xl bg-white p-6 text-brand-900 shadow-2xl">
          <h1 className="text-lg font-bold">Sign in to manage content</h1>
          <p className="mt-1 text-xs text-brand-600">
            Use your administrator username or email. Two-factor codes are required if enabled on your account.
          </p>

          <label className="mt-5 block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-600">Username or email</span>
            <input
              name="identifier"
              required
              autoComplete="username"
              defaultValue="saf-admin"
              className="w-full rounded-lg border border-brand-200 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
          </label>

          <label className="mt-3 block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-600">Password</span>
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="w-full rounded-lg border border-brand-200 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
          </label>

          <label className="mt-3 block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-600">Two-factor code (if enabled)</span>
            <input name="code" inputMode="numeric" className="w-full rounded-lg border border-brand-200 px-3 py-2.5 text-sm outline-none focus:border-brand-500" />
          </label>

          {state.error ? <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{state.error}</p> : null}

          <button
            type="submit"
            disabled={pending}
            className="mt-5 w-full rounded-lg bg-brand-700 py-3 text-sm font-bold text-white transition hover:bg-brand-800 disabled:opacity-60"
          >
            {pending ? "Signing in…" : "Sign in"}
          </button>

          <p className="mt-4 text-[11px] leading-relaxed text-brand-500">
            Accounts are locked for 15 minutes after repeated failed attempts. Every sign-in attempt is recorded in the audit log.
          </p>
        </form>
      </div>
    </div>
  );
}
