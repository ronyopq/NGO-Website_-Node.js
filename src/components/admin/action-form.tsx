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
      <button type="submit" disabled={disabled || pending} className={submitClass ?? "button button-primary"}>
        {pending ? "Working…" : submitLabel}
      </button>
    </form>
  );
}
