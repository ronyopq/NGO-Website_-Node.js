"use client";

import { useRouter } from "next/navigation";
import { useTransition, type ReactNode } from "react";
import { trashStoryAction } from "@/app/admin/actions";

/**
 * Table behaviour for the WordPress-style list tables. WordPress' "select all"
 * box in the header ticks every row checkbox in the same form.
 */
export function SelectAllCheckbox({ label = "Select all" }: { label?: string }) {
  return (
    <input
      type="checkbox"
      aria-label={label}
      onChange={(event) => {
        const form = event.currentTarget.closest("form");
        if (!form) return;
        const checked = event.currentTarget.checked;
        form.querySelectorAll<HTMLInputElement>('input[name="selected"]').forEach((box) => {
          box.checked = checked;
        });
      }}
    />
  );
}

/** Row action links ("Edit | View | Trash") — revealed on row hover by CSS. */
export function RowActions({ children }: { children: ReactNode }) {
  return <div className="row-actions">{children}</div>;
}

/**
 * The red "Delete" row action on the Posts list table.
 *
 * It calls the server action directly instead of using `formAction`: React
 * serialises a `formAction` button's own name/value as the action reference,
 * which would swallow the row id. Calling the action and refreshing the route
 * keeps the row id intact and makes the deleted row disappear immediately.
 */
export function DeletePostButton({ id, title, label = "Delete" }: { id: number; title: string; label?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      className="button-link-delete"
      disabled={pending}
      onClick={() => {
        if (!window.confirm(`Delete “${title}” permanently? This cannot be undone.`)) return;
        const formData = new FormData();
        formData.set("id", String(id));
        startTransition(async () => {
          await trashStoryAction(formData);
          router.refresh();
        });
      }}
    >
      {pending ? "Deleting…" : label}
    </button>
  );
}
