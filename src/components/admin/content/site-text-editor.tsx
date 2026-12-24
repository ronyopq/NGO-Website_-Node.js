"use client";

import { useActionState, useState } from "react";
import { resetSiteTextAction, saveSiteTextAction, type ActionState } from "@/app/admin/site-actions";
import { Notice, btnPrimary } from "@/components/admin/kit";
import type { SiteTextField } from "@/content/site-text";

type Group = { key: string; label: string; description: string; fields: SiteTextField[] };

export function SiteTextEditor({
  groups,
  values,
  defaults,
  changed,
  canEdit,
}: {
  groups: Group[];
  values: Record<string, string>;
  defaults: Record<string, string>;
  changed: string[];
  canEdit: boolean;
}) {
  const [draft, setDraft] = useState<Record<string, string>>(values);
  const [dirty, setDirty] = useState(false);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveSiteTextAction, {});
  const [resetState, resetAction, resetting] = useActionState<ActionState, FormData>(resetSiteTextAction, {});

  const set = (key: string, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const changedSet = new Set(changed);

  return (
    <form action={formAction} className="wp-text-editor">
      <Notice state={state} />
      <Notice state={resetState} />

      <div className="wp-text-savebar">
        <div>
          <strong>{dirty ? "Unsaved changes" : "All wording saved"}</strong>
          <span>{changed.length === 0 ? "Everything is using the original wording." : `${changed.length} changed from the original.`}</span>
        </div>
        <button type="submit" className={`button ${btnPrimary}`} disabled={!canEdit || pending}>
          {pending ? "Saving…" : "Save all wording"}
        </button>
      </div>

      {groups.map((group) => (
        <section className="postbox wp-text-group" key={group.key}>
          <header className="wp-text-group-head">
            <div>
              <h2>{group.label}</h2>
              <p>{group.description}</p>
            </div>
            {canEdit ? (
              <button
                type="submit"
                formAction={resetAction}
                name="group"
                value={group.key}
                className="button"
                disabled={resetting}
                title="Put this group back to the wording the website shipped with."
              >
                Restore original
              </button>
            ) : null}
          </header>
          <div className="wp-text-fields">
            {group.fields.map((field) => {
              const key = String(field.key);
              const value = draft[key] ?? "";
              const original = defaults[key] ?? "";
              const differs = value !== original;
              return (
                <label className="wp-text-field" key={key}>
                  <span className="wp-text-label">
                    {field.label}
                    {differs || changedSet.has(key) ? <em>changed</em> : null}
                  </span>
                  {field.multiline ? (
                    <textarea
                      name={key}
                      rows={3}
                      value={value}
                      disabled={!canEdit}
                      onChange={(event) => set(key, event.target.value)}
                      placeholder={original}
                    />
                  ) : (
                    <input
                      type="text"
                      name={key}
                      value={value}
                      disabled={!canEdit}
                      onChange={(event) => set(key, event.target.value)}
                      placeholder={original}
                    />
                  )}
                  {field.hint ? <small>{field.hint}</small> : differs ? <small>Original: “{original}”</small> : null}
                </label>
              );
            })}
          </div>
        </section>
      ))}

      <div className="wp-text-savebar wp-text-savebar-bottom">
        <div>
          <strong>{dirty ? "Unsaved changes" : "All wording saved"}</strong>
          <span>Changes appear on the website as soon as you save.</span>
        </div>
        <button type="submit" className={`button ${btnPrimary}`} disabled={!canEdit || pending}>
          {pending ? "Saving…" : "Save all wording"}
        </button>
      </div>
    </form>
  );
}
