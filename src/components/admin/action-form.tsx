"use client";

import { useActionState } from "react";
import type { ActionState } from "@/app/admin/actions";
import { Notice } from "@/components/admin/kit";

export function ActionForm({
  action,
  children,
  className = "grid gap-3",
  submitLabel,
  submitClass,
  disabled,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  className?: string;
  submitLabel: string;
  submitClass?: string;
  disabled?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className={className}>
      {children}
      <Notice state={state} />
      <button type="submit" disabled={disabled || pending} className={submitClass ?? "inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:opacity-60"}>
        {pending ? "Working…" : submitLabel}
      </button>
    </form>
  );
}
