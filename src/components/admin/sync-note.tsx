"use client";

import { useActionState } from "react";
import { Notice } from "@/components/admin/kit";
import { restoreListAction } from "@/app/admin/list-actions";
import type { ActionState } from "@/app/admin/team-actions";

/**
 * The reassurance line at the top of every content manager.
 *
 * It states plainly that the list below IS the website — nothing is hidden in
 * the code — and offers a one-click way to put the original copy back if the
 * section has been emptied by accident.
 */
export function SyncNote({
  type,
  label,
  count,
  publicHref,
  publicLabel,
  canRestore = true,
}: {
  type: string;
  label: string;
  count: number;
  publicHref: string;
  publicLabel: string;
  canRestore?: boolean;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(restoreListAction, {});

  return (
    <div className="wp-sync-note">
      <Notice state={state} />
      <div className="wp-sync-note-inner">
        <span className="wp-sync-dot" aria-hidden="true" />
        <p>
          <strong>This list is your website.</strong>{" "}
          {count === 0 ? (
            <>
              The {label.toLowerCase()} section is currently empty, so visitors see nothing there. Add an item, or restore
              the original content below.
            </>
          ) : (
            <>
              The {count} {label.toLowerCase()} below are exactly what visitors see on{" "}
              <a href={publicHref} target="_blank" rel="noreferrer">
                {publicLabel}
              </a>
              . Edits appear on the website as soon as you save.
            </>
          )}
        </p>
        {canRestore ? (
          <form action={action}>
            <input type="hidden" name="type" value={type} />
            <button
              type="submit"
              className="button"
              disabled={pending}
              title={`Replace this list with the ${label.toLowerCase()} that shipped with the website. Your current items in this list will be removed.`}
            >
              {pending ? "Restoring…" : "Restore the original"}
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
