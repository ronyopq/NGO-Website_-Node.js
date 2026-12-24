"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import {
  addMenuItemsAction,
  bulkMenuItemsAction,
  deleteMenuItemAction,
  moveMenuItemAction,
  saveMenuItemAction,
  toggleMenuItemAction,
  type ActionState,
} from "@/app/admin/site-actions";
import { Notice } from "@/components/admin/kit";
import { MediaPickerButton } from "@/components/admin/media/media-picker";

export type EditorMenuItem = {
  id: number;
  label: string;
  href: string;
  parentId: number | null;
  sortOrder: number;
  target: string;
  enabled: boolean;
  highlight: boolean;
  description: string;
  image: string;
};

export type MenuEditorProps = {
  location: string;
  items: EditorMenuItem[];
  sources: { label: string; items: { label: string; href: string }[] }[];
  parentOptions: { id: number; label: string }[];
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
};

const blank = (location: string): EditorMenuItem => ({
  id: 0,
  label: "",
  href: "",
  parentId: null,
  sortOrder: 0,
  target: "_self",
  enabled: true,
  highlight: false,
  description: "",
  image: "",
});

/** Flattens the stored rows into display order, remembering the nesting depth. */
function ordered(items: EditorMenuItem[]): { item: EditorMenuItem; depth: number }[] {
  const out: { item: EditorMenuItem; depth: number }[] = [];
  const roots = items.filter((i) => !i.parentId).sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
  const walk = (parentId: number | null, depth: number) => {
    items
      .filter((i) => (i.parentId ?? null) === parentId)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
      .forEach((item) => {
        out.push({ item, depth });
        if (depth < 2) walk(item.id, depth + 1);
      });
  };
  roots.forEach((item) => {
    out.push({ item, depth: 0 });
    walk(item.id, 1);
  });
  return out;
}

export function MenuEditor({ location, items, sources, parentOptions, canCreate, canEdit, canDelete }: MenuEditorProps) {
  const router = useRouter();
  const [openId, setOpenId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [checked, setChecked] = useState<number[]>([]);
  const [draft, setDraft] = useState<EditorMenuItem>(blank(location));
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveMenuItemAction, {});
  const [addState, addFormAction, addPending] = useActionState<ActionState, FormData>(addMenuItemsAction, {});

  const rows = ordered(items);

  function edit(item: EditorMenuItem) {
    setAdding(false);
    setOpenId(openId === item.id ? null : item.id);
    setDraft(item);
  }

  return (
    <div className="menu-editor">
      {/* ---------------------------------------------------------- left column */}
      <div>
        {canCreate ? (
          <section className="postbox">
            <div className="postbox-header">
              <h2 className="hndle">Add menu items</h2>
            </div>
            <div className="inside">
              <form action={addFormAction} className="grid gap-3">
                <input type="hidden" name="location" value={location} />
                <label className="wp-field">
                  <span className="wp-field-label">Add under</span>
                  <select name="parentId" className="regular-text" defaultValue="">
                    <option value="">Top level</option>
                    {parentOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                {sources.map((group) => (
                  <details key={group.label} open={group.label === "Pages"}>
                    <summary>
                      <strong>{group.label}</strong> ({group.items.length})
                    </summary>
                    <div className="menu-source-list">
                      {group.items.map((source) => (
                        <label key={`${group.label}-${source.href}`}>
                          <input type="checkbox" name="pick" value={`${source.label}|||${source.href}`} />
                          <span>{source.label}</span>
                          <input type="hidden" name="label" value={source.label} disabled />
                          <input type="hidden" name="href" value={source.href} disabled />
                        </label>
                      ))}
                    </div>
                  </details>
                ))}

                <details>
                  <summary>
                    <strong>Custom link</strong>
                  </summary>
                  <div className="menu-source-list">
                    <label className="wp-field">
                      <span className="wp-field-label">Label</span>
                      <input className="regular-text" name="customLabel" placeholder="e.g. Annual Report 2026" />
                    </label>
                    <label className="wp-field">
                      <span className="wp-field-label">URL</span>
                      <input className="regular-text" name="customHref" placeholder="/our-impact or https://…" />
                    </label>
                  </div>
                </details>

                <Notice state={addState} />
                <button type="submit" className="button button-primary" disabled={addPending}>
                  {addPending ? "Adding…" : "Add to menu"}
                </button>
              </form>
            </div>
          </section>
        ) : null}
      </div>

      {/* --------------------------------------------------------- right column */}
      <div>
        <section className="postbox">
          <div className="postbox-header">
            <h2 className="hndle">Menu structure — {location}</h2>
            <div className="postbox-actions">
              {canCreate ? (
                <button
                  type="button"
                  className="button"
                  onClick={() => {
                    setAdding((v) => !v);
                    setOpenId(null);
                    setDraft(blank(location));
                  }}
                >
                  + Add link manually
                </button>
              ) : null}
            </div>
          </div>
          <div className="inside">
            {items.length === 0 ? (
              <p className="menu-drop-hint">No items yet. Add pages from the left, or import the current navigation.</p>
            ) : (
              <>
                {canEdit || canDelete ? (
                  <form action={bulkMenuItemsAction} className="tablenav bulk-actions">
                    <label>
                      <span className="screen-reader-text">Bulk action</span>
                      <select name="bulkAction" defaultValue="">
                        <option value="">Bulk actions</option>
                        <option value="show">Show</option>
                        <option value="hide">Hide</option>
                        {canDelete ? <option value="delete">Delete</option> : null}
                      </select>
                    </label>
                    {checked.map((id) => (
                      <input key={id} type="hidden" name="selected" value={id} />
                    ))}
                    <button type="submit" className="button" disabled={checked.length === 0}>
                      Apply
                    </button>
                    <span className="displaying-num">{checked.length} selected</span>
                  </form>
                ) : null}

                <div>
                  {rows.map(({ item, depth }) => (
                    <div
                      key={item.id}
                      className={`menu-item-card${item.enabled ? "" : " is-disabled"}${depth === 1 ? " is-nested" : depth >= 2 ? " is-nested-deep" : ""}`}
                    >
                      <div className="menu-item-head">
                        {canEdit || canDelete ? (
                          <input
                            type="checkbox"
                            checked={checked.includes(item.id)}
                            onChange={(e) => setChecked((prev) => (e.target.checked ? [...prev, item.id] : prev.filter((c) => c !== item.id)))}
                            aria-label={`Select ${item.label}`}
                          />
                        ) : null}
                        <button type="button" className="menu-item-head-button" onClick={() => edit(item)} aria-expanded={openId === item.id}>
                          <span className="menu-item-handle" aria-hidden>
                            ⠿
                          </span>
                          <span className="menu-item-title">{item.label}</span>
                          <span className="menu-item-type">{item.enabled ? (item.highlight ? "button" : "link") : "hidden"}</span>
                        </button>
                      </div>

                      {openId === item.id ? (
                        <div className="menu-item-body">
                          <MenuItemForm
                            key={item.id}
                            item={draft}
                            setDraft={setDraft}
                            location={location}
                            parentOptions={parentOptions.filter((p) => p.id !== item.id)}
                            formAction={formAction}
                            state={state}
                            pending={pending}
                            canEdit={canEdit}
                            canDelete={canDelete}
                            onDelete={async () => {
                              if (!window.confirm(`Remove “${item.label}” from the menu?`)) return;
                              const data = new FormData();
                              data.append("id", String(item.id));
                              await deleteMenuItemAction(data);
                              setOpenId(null);
                              router.refresh();
                            }}
                          />
                        </div>
                      ) : (
                        <div className="menu-item-actions">
                          {canEdit ? (
                            <>
                              <form action={toggleMenuItemAction}>
                                <input type="hidden" name="id" value={item.id} />
                                <button type="submit" className="button button-small">
                                  {item.enabled ? "Hide" : "Show"}
                                </button>
                              </form>
                              {(["up", "down", "in", "out"] as const).map((direction) => (
                                <form key={direction} action={moveMenuItemAction}>
                                  <input type="hidden" name="id" value={item.id} />
                                  <input type="hidden" name="direction" value={direction} />
                                  <button type="submit" className="button button-small" aria-label={`Move ${item.label} ${direction}`}>
                                    {direction === "up" ? "↑" : direction === "down" ? "↓" : direction === "in" ? "→ nest" : "← unnest"}
                                  </button>
                                </form>
                              ))}
                              <button type="button" className="button button-small" onClick={() => edit(item)}>
                                Edit
                              </button>
                            </>
                          ) : null}
                          {canDelete ? (
                            <button
                              type="button"
                              className="button button-small button-danger"
                              onClick={async () => {
                                if (!window.confirm(`Remove “${item.label}” from the menu?`)) return;
                                const data = new FormData();
                                data.append("id", String(item.id));
                                await deleteMenuItemAction(data);
                                router.refresh();
                              }}
                            >
                              Remove
                            </button>
                          ) : null}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}

            {adding ? (
              <div className="menu-item-card is-nested">
                <div className="menu-item-head">
                  <span className="menu-item-title">New menu item</span>
                </div>
                <div className="menu-item-body">
                  <MenuItemForm
                    item={draft}
                    setDraft={setDraft}
                    location={location}
                    parentOptions={parentOptions}
                    formAction={formAction}
                    state={state}
                    pending={pending}
                    canEdit={canCreate}
                    canDelete={false}
                    onDelete={() => setAdding(false)}
                    deleteLabel="Cancel"
                  />
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}

function MenuItemForm({
  item,
  setDraft,
  location,
  parentOptions,
  formAction,
  state,
  pending,
  canEdit,
  canDelete,
  onDelete,
  deleteLabel = "Remove",
}: {
  item: EditorMenuItem;
  setDraft: (item: EditorMenuItem) => void;
  location: string;
  parentOptions: { id: number; label: string }[];
  formAction: (payload: FormData) => void;
  state: ActionState;
  pending: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onDelete: () => void;
  deleteLabel?: string;
}) {
  return (
    <form action={formAction} className="grid gap-3">
      <input type="hidden" name="id" value={item.id || ""} />
      <input type="hidden" name="location" value={location} />

      <label className="wp-field">
        <span className="wp-field-label">Navigation label</span>
        <input
          className="regular-text"
          name="label"
          value={item.label}
          onChange={(e) => setDraft({ ...item, label: e.target.value })}
          required
          disabled={!canEdit}
        />
      </label>

      <label className="wp-field">
        <span className="wp-field-label">URL</span>
        <input
          className="regular-text"
          name="href"
          value={item.href}
          onChange={(e) => setDraft({ ...item, href: e.target.value })}
          placeholder="/our-impact or https://…"
          disabled={!canEdit}
        />
      </label>

      <div className="field-row">
        <label className="wp-field">
          <span className="wp-field-label">Parent item</span>
          <select
            className="regular-text"
            name="parentId"
            value={item.parentId ?? ""}
            onChange={(e) => setDraft({ ...item, parentId: e.target.value ? Number(e.target.value) : null })}
            disabled={!canEdit}
          >
            <option value="">Top level</option>
            {parentOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="wp-field">
          <span className="wp-field-label">Open in</span>
          <select
            className="regular-text"
            name="target"
            value={item.target}
            onChange={(e) => setDraft({ ...item, target: e.target.value })}
            disabled={!canEdit}
          >
            <option value="_self">Same window</option>
            <option value="_blank">New tab</option>
          </select>
        </label>
      </div>

      <label className="wp-field">
        <span className="wp-field-label">Description (shown in the mega menu)</span>
        <input
          className="regular-text"
          name="description"
          value={item.description}
          onChange={(e) => setDraft({ ...item, description: e.target.value })}
          disabled={!canEdit}
        />
      </label>

      <div className="wp-field">
        <span className="wp-field-label">Mega menu image</span>
        <div className="image-field">
          <span className="image-field-preview">
            {item.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.image} alt="" />
            ) : (
              <span className="description">None</span>
            )}
          </span>
          <input
            className="regular-text"
            name="image"
            value={item.image}
            onChange={(e) => setDraft({ ...item, image: e.target.value })}
            placeholder="https://… or pick from the media library"
            disabled={!canEdit}
          />
          {canEdit ? <MediaPickerButton onSelect={(url) => setDraft({ ...item, image: url })} label="Choose image" /> : null}
        </div>
      </div>

      <label className="wp-check">
        <input type="checkbox" name="enabled" checked={item.enabled} onChange={(e) => setDraft({ ...item, enabled: e.target.checked })} disabled={!canEdit} />{" "}
        Show this item in the menu
      </label>
      <label className="wp-check">
        <input
          type="checkbox"
          name="highlight"
          checked={item.highlight}
          onChange={(e) => setDraft({ ...item, highlight: e.target.checked })}
          disabled={!canEdit}
        />{" "}
        Highlight it (renders in the brand colour)
      </label>

      <Notice state={state} />

      <div className="menu-item-actions">
        {canEdit ? (
          <button type="submit" className="button button-primary" disabled={pending}>
            {pending ? "Saving…" : item.id ? "Save item" : "Add to menu"}
          </button>
        ) : null}
        {canDelete || deleteLabel === "Cancel" ? (
          <button type="button" className="button button-danger" onClick={onDelete}>
            {deleteLabel}
          </button>
        ) : null}
      </div>
    </form>
  );
}
