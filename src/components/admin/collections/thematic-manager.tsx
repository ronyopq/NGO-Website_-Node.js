"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import {
  deleteThematicAction,
  importThematicAction,
  moveThematicAction,
  saveThematicAction,
  toggleThematicAction,
  type ActionState,
} from "@/app/admin/collections-actions";
import { Notice } from "@/components/admin/kit";
import { ClientPager, usePageSlice } from "@/components/client-pager";
import { MediaPickerButton } from "@/components/admin/media/media-picker";
import type { ThematicArea } from "@/lib/admin/collections";

const blank = (): ThematicArea => ({ id: 0, slug: "", title: "", summary: "", image: "", blocks: [], enabled: true, sortOrder: 0 });

/** The stored blocks, written back in the plain-text format the editor uses. */
function toText(blocks: ThematicArea["blocks"]): string {
  return blocks
    .map((block) => {
      if (block.type === "h3") return `### ${block.text ?? ""}`;
      if (block.type === "ul") return (block.items ?? []).map((item) => `- ${item}`).join("\n");
      return block.text ?? "";
    })
    .filter(Boolean)
    .join("\n\n");
}

export function ThematicManager({
  areas,
  canCreate,
  canEdit,
  canDelete,
}: {
  areas: ThematicArea[];
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<ThematicArea | null>(null);
  const [page, setPage] = useState(1);
  const perPage = 20;
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveThematicAction, {});
  const [importState, importAction, importing] = useActionState<ActionState, FormData>(importThematicAction, {});

  const { rows, total, pages, page: currentPage } = usePageSlice(areas, page, perPage);
  const offset = (currentPage - 1) * perPage;

  return (
    <div>
      <Notice state={importState} />

      <div className="wp-toolbar">
        <div className="wp-toolbar-left">
          {canCreate ? (
            <button type="button" className="button button-primary" onClick={() => setEditing(blank())}>
              + Add area
            </button>
          ) : null}
          {canCreate ? (
            <form action={importAction}>
              <button type="submit" className="button" disabled={importing}>
                {importing ? "Importing…" : areas.length === 0 ? "Import the current areas" : "Import missing areas"}
              </button>
            </form>
          ) : null}
        </div>
        <div className="wp-toolbar-right">
          <span className="displaying-num">
            {areas.length} area{areas.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      {areas.length === 0 ? (
        <div className="media-empty">
          <p>
            <strong>No thematic areas have been added yet.</strong>
          </p>
          <p>Import the areas already on the website, or create a new one.</p>
        </div>
      ) : (
        <ul className="team-grid" id="thematic-manager-grid">
          {rows.map((area, index) => (
            <li key={area.id} className={`team-card${area.enabled ? "" : " is-hidden"}`}>
              <button type="button" className="team-card-main" onClick={() => canEdit && setEditing(area)}>
                <span className="team-card-photo is-wide">
                  {area.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={area.image} alt={area.title} loading="lazy" />
                  ) : (
                    <span className="team-card-initials">{area.title.slice(0, 2).toUpperCase()}</span>
                  )}
                </span>
                <span className="team-card-body">
                  <span className="team-card-name">{area.title}</span>
                  <span className="team-card-role">/thematic-areas/{area.slug}</span>
                  <span className="team-card-meta">
                    {area.enabled ? <span className="wp-badge wp-badge-good">Shown</span> : <span className="wp-badge wp-badge-warn">Hidden</span>}
                    <span className="wp-badge wp-badge-neutral">{area.blocks.length} paragraphs</span>
                  </span>
                </span>
              </button>

              <div className="team-card-actions">
                {canEdit ? (
                  <>
                    <button type="button" className="button button-small" onClick={() => setEditing(area)}>
                      Edit
                    </button>
                    <form action={moveThematicAction}>
                      <input type="hidden" name="id" value={area.id} />
                      <input type="hidden" name="direction" value="up" />
                      <button type="submit" className="button button-small" aria-label={`Move ${area.title} up`} disabled={offset + index === 0}>
                        ↑
                      </button>
                    </form>
                    <form action={moveThematicAction}>
                      <input type="hidden" name="id" value={area.id} />
                      <input type="hidden" name="direction" value="down" />
                      <button type="submit" className="button button-small" aria-label={`Move ${area.title} down`}>
                        ↓
                      </button>
                    </form>
                    <form action={toggleThematicAction}>
                      <input type="hidden" name="id" value={area.id} />
                      <button type="submit" className="button button-small">
                        {area.enabled ? "Hide" : "Show"}
                      </button>
                    </form>
                  </>
                ) : null}
                <a className="button button-small" href={`/thematic-areas/${area.slug}`} target="_blank" rel="noreferrer">
                  View
                </a>
                {canDelete ? (
                  <button
                    type="button"
                    className="button button-small button-danger"
                    onClick={async () => {
                      if (!window.confirm(`Delete “${area.title}”? Its page will stop working.`)) return;
                      const data = new FormData();
                      data.set("id", String(area.id));
                      await deleteThematicAction(data);
                      router.refresh();
                    }}
                  >
                    Delete
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}

      <ClientPager
        page={currentPage}
        pages={pages}
        total={total}
        perPage={perPage}
        onPage={setPage}
        noun="area"
        nounPlural="areas"
        scrollTargetId="thematic-manager-grid"
      />

      {editing ? (
        <ThematicEditor
          key={editing.id || "new"}
          area={editing}
          canEdit={editing.id === 0 ? canCreate : canEdit}
          formAction={formAction}
          state={state}
          pending={pending}
          onClose={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      ) : null}
    </div>
  );
}

function ThematicEditor({
  area,
  canEdit,
  formAction,
  state,
  pending,
  onClose,
}: {
  area: ThematicArea;
  canEdit: boolean;
  formAction: (payload: FormData) => void;
  state: ActionState;
  pending: boolean;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState({ ...area, body: toText(area.blocks) });

  return (
    <div className="media-detail-backdrop" onClick={onClose}>
      <aside className="media-detail collection-editor is-wide" role="dialog" aria-label={area.id ? `Edit ${area.title}` : "Add a thematic area"} onClick={(e) => e.stopPropagation()}>
        <header className="media-detail-header">
          <h2>{area.id ? `Edit ${area.title}` : "Add a thematic area"}</h2>
          <button type="button" className="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>

        <form action={formAction} className="wp-form-body">
          <input type="hidden" name="id" value={draft.id || ""} />
          <input type="hidden" name="image" value={draft.image} />

          <div className="form-table-grid">
            <label className="wp-field">
              <span className="wp-field-label">Title</span>
              <input className="regular-text" name="title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} required disabled={!canEdit} />
            </label>
            <label className="wp-field">
              <span className="wp-field-label">Web address</span>
              <input
                className="regular-text"
                name="slug"
                value={draft.slug}
                onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                placeholder="climate-smart-agriculture"
                disabled={!canEdit}
              />
              <span className="description">The part after /thematic-areas/. Leave empty to build it from the title.</span>
            </label>
          </div>

          <div className="wp-field is-wide">
            <span className="wp-field-label">Picture</span>
            <div className="image-field">
              <span className="image-field-preview" style={{ width: 160, height: 92, flex: "0 0 160px" }}>
                {draft.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={draft.image} alt="" />
                ) : (
                  <span className="description">None</span>
                )}
              </span>
              <div style={{ flex: "1 1 220px" }}>
                <input className="regular-text" type="text" value={draft.image} onChange={(e) => setDraft({ ...draft, image: e.target.value })} disabled={!canEdit} />
                <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {canEdit ? <MediaPickerButton onSelect={(url) => setDraft({ ...draft, image: url })} label="Choose picture" /> : null}
                </div>
              </div>
            </div>
          </div>

          <label className="wp-field is-wide">
            <span className="wp-field-label">Short summary</span>
            <textarea className="regular-text" name="summary" rows={2} value={draft.summary} onChange={(e) => setDraft({ ...draft, summary: e.target.value })} disabled={!canEdit} />
          </label>

          <label className="wp-field is-wide">
            <span className="wp-field-label">Page wording</span>
            <textarea
              className="regular-text"
              name="body"
              rows={16}
              value={draft.body}
              onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              disabled={!canEdit}
            />
            <span className="description">
              Leave a blank line between paragraphs. Start a line with <code>### </code> for a heading, and with <code>- </code> for a bullet list.
            </span>
          </label>

          <input type="hidden" name="sortOrder" value={draft.sortOrder} />
          <label className="wp-check">
            <input type="checkbox" name="enabled" checked={draft.enabled} onChange={(e) => setDraft({ ...draft, enabled: e.target.checked })} disabled={!canEdit} /> Show
            this area on the website
          </label>

          <Notice state={state} />

          <div className="wp-form-actions">
            <button type="submit" className="button button-primary" disabled={!canEdit || pending}>
              {pending ? "Saving…" : draft.id ? "Save area" : "Add area"}
            </button>
            <button type="button" className="button" onClick={onClose}>
              Close
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
