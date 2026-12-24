"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  deleteStoryForeverAction,
  duplicateStoryAction,
  quickEditStoryAction,
  restoreStoryAction,
  trashStorySoftAction,
} from "@/app/admin/site-actions";

/**
 * The WordPress row actions under a post title: Edit | Quick Edit | Duplicate |
 * View | Trash — or Restore | Delete permanently when the post is in the bin.
 *
 * Every button calls its server action directly and then refreshes the route,
 * so nothing here depends on formAction serialisation (which would swallow the
 * row id).
 */
export function PostRowActions({
  id,
  title,
  slug,
  category,
  country,
  published,
  featured,
  trashed,
  canEdit,
  canCreate,
  canDelete,
  categories,
  countries,
}: {
  id: number;
  title: string;
  slug: string;
  category: string;
  country: string;
  published: boolean;
  featured: boolean;
  trashed: boolean;
  canEdit: boolean;
  canCreate: boolean;
  canDelete: boolean;
  categories: string[];
  countries: string[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [quickEdit, setQuickEdit] = useState(false);
  const [draft, setDraft] = useState({ title, slug, category, country, published, featured });
  const [error, setError] = useState<string | null>(null);

  function run(action: (data: FormData) => Promise<void>, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    const data = new FormData();
    data.set("id", String(id));
    startTransition(async () => {
      await action(data);
      router.refresh();
    });
  }

  if (trashed) {
    return (
      <div className="row-actions">
        {canEdit ? (
          <button type="button" className="link-button" disabled={pending} onClick={() => run(restoreStoryAction)}>
            {pending ? "Restoring…" : "Restore"}
          </button>
        ) : null}
        {canDelete ? (
          <button
            type="button"
            className="link-button is-danger"
            disabled={pending}
            onClick={() => run(deleteStoryForeverAction, `Permanently delete “${title}”? This cannot be undone.`)}
          >
            Delete permanently
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <>
      <div className="row-actions">
        {canEdit ? <Link href={`/admin/content?tab=posts&edit=${id}`}>Edit</Link> : null}
        {canEdit ? (
          <button type="button" className="link-button" onClick={() => setQuickEdit((v) => !v)} aria-expanded={quickEdit}>
            Quick Edit
          </button>
        ) : null}
        {canCreate ? (
          <button type="button" className="link-button" disabled={pending} onClick={() => run(duplicateStoryAction)}>
            Duplicate
          </button>
        ) : null}
        <a href={`/blogs-and-articles/${slug}`} target="_blank" rel="noreferrer">
          View
        </a>
        {canDelete ? (
          <button
            type="button"
            className="link-button is-danger"
            disabled={pending}
            onClick={() => run(trashStorySoftAction, `Move “${title}” to the trash? You can restore it later.`)}
          >
            {pending ? "Working…" : "Trash"}
          </button>
        ) : null}
      </div>

      {quickEdit ? (
        <form
          className="quick-edit-form"
          action={undefined}
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData();
            data.set("id", String(id));
            data.set("title", draft.title);
            data.set("slug", draft.slug);
            data.set("category", draft.category);
            data.set("country", draft.country);
            data.set("published", draft.published ? "on" : "");
            data.set("featured", draft.featured ? "on" : "");
            startTransition(async () => {
              const result = await quickEditStoryAction({}, data);
              if (result.error) setError(result.error);
              else {
                setError(null);
                setQuickEdit(false);
                router.refresh();
              }
            });
          }}
        >
          {error ? <p className="quick-edit-error">{error}</p> : null}
          <div className="field-row">
            <label className="wp-field">
              <span className="wp-field-label">Title</span>
              <input className="regular-text" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </label>
            <label className="wp-field">
              <span className="wp-field-label">Slug</span>
              <input className="regular-text" value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} />
            </label>
            <label className="wp-field">
              <span className="wp-field-label">Category</span>
              <select className="regular-text" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
                {(categories.includes(draft.category) ? categories : [draft.category, ...categories]).map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
            <label className="wp-field">
              <span className="wp-field-label">Region</span>
              <select className="regular-text" value={draft.country} onChange={(e) => setDraft({ ...draft, country: e.target.value })}>
                {(countries.includes(draft.country) ? countries : [draft.country, ...countries]).map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="quick-edit-checks">
            <label className="wp-check">
              <input type="checkbox" checked={draft.published} onChange={(e) => setDraft({ ...draft, published: e.target.checked })} /> Published
            </label>
            <label className="wp-check">
              <input type="checkbox" checked={draft.featured} onChange={(e) => setDraft({ ...draft, featured: e.target.checked })} /> Featured
            </label>
          </div>
          <div className="menu-item-actions">
            <button type="submit" className="button button-primary" disabled={pending}>
              {pending ? "Saving…" : "Update"}
            </button>
            <button type="button" className="button" onClick={() => setQuickEdit(false)}>
              Cancel
            </button>
          </div>
        </form>
      ) : null}
    </>
  );
}
