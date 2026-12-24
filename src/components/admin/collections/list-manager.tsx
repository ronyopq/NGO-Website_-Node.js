"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import {
  bulkListAction,
  deleteListItemAction,
  importListAction,
  moveListItemAction,
  saveListItemAction,
  toggleListItemAction,
  type ActionState,
} from "@/app/admin/list-actions";
import { Notice } from "@/components/admin/kit";
import { ClientPager, usePageSlice } from "@/components/client-pager";
import { MediaPickerButton } from "@/components/admin/media/media-picker";
import type { ListItem, ListKind } from "@/lib/admin/site-lists";

/** One configurable list screen — used for projects, reports, tenders and albums. */
export type ListConfig = {
  kind: ListKind;
  /** Label of one entry, e.g. "project". */
  noun: string;
  /** Label of several, e.g. "projects". */
  plural: string;
  addLabel: string;
  importLabel: string;
  emptyTitle: string;
  emptyText: string;
  showImage: boolean;
  imageLabel: string;
  showCategory: boolean;
  categoryLabel: string;
  categoryHint: string;
  showRegion: boolean;
  regionLabel: string;
  showSummary: boolean;
  summaryLabel: string;
  showBody: boolean;
  bodyLabel: string;
  urlLabel: string;
  urlHint: string;
  showDate: boolean;
  dateLabel: string;
  showClosing: boolean;
  showHref: boolean;
  showStatus: boolean;
  showImages: boolean;
  /** Fields shown under the title, in order. Serialisable on purpose. */
  describeFields: ("category" | "region" | "date" | "closing" | "count" | "none")[];
  /** Public page the "View" button opens. */
  viewPath: string;
  /** Shown under the title when every field is empty. */
  describeFallback: string;
  /** Put before the date, e.g. "Issued ". */
  datePrefix?: string;
};

/** Built from the config, so nothing but plain data crosses the server boundary. */
function describeItem(config: ListConfig, item: ListItem): string {
  const extra = item.extra as { closing?: string; count?: number };
  const parts = config.describeFields
    .map((field) => {
      if (field === "category") return item.category;
      if (field === "region") return item.region;
      if (field === "date") return item.date ? `${config.datePrefix ?? ""}${item.date}` : "";
      if (field === "closing") return extra.closing ? `Closes ${extra.closing}` : "";
      if (field === "count") {
        const count = Number(extra.count ?? 0);
        return `${count} photograph${count === 1 ? "" : "s"}`;
      }
      return "";
    })
    .filter(Boolean);
  return parts.join(" · ") || config.describeFallback;
}

const blank = (kind: ListKind): ListItem => ({
  id: 0,
  kind,
  title: "",
  slug: "",
  summary: "",
  body: "",
  image: "",
  category: "",
  region: "",
  url: "",
  date: "",
  extra: {},
  enabled: true,
  sortOrder: 0,
});

export function ListManager({
  config,
  items,
  canCreate,
  canEdit,
  canDelete,
}: {
  config: ListConfig;
  items: ListItem[];
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<ListItem | null>(null);
  const [checked, setChecked] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 20;
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveListItemAction, {});
  const [importState, importAction, importing] = useActionState<ActionState, FormData>(importListAction, {});

  const visible = items.filter((item) => !search.trim() || `${item.title} ${item.category} ${item.region} ${item.summary}`.toLowerCase().includes(search.toLowerCase()));
  // One page at a time. `offset` keeps the reorder arrows honest, because the
  // first card on page 2 is not the first card in the list.
  const { rows, total, pages, page: currentPage } = usePageSlice(visible, page, perPage);
  const offset = (currentPage - 1) * perPage;

  return (
    <div>
      <Notice state={importState} />

      <div className="wp-toolbar">
        <div className="wp-toolbar-left">
          {canCreate ? (
            <button type="button" className="button button-primary" onClick={() => setEditing(blank(config.kind))}>
              + {config.addLabel}
            </button>
          ) : null}
          {canCreate ? (
            <form action={importAction}>
              <input type="hidden" name="kind" value={config.kind} />
              <button type="submit" className="button" disabled={importing}>
                {importing ? "Importing…" : config.importLabel}
              </button>
            </form>
          ) : null}
        </div>
        <div className="wp-toolbar-right">
          <input
            type="search"
            className="regular-text"
            placeholder={`Search ${config.plural}…`}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            aria-label={`Search ${config.plural}`}
          />
        </div>
      </div>

      {canEdit || canDelete ? (
        <form action={bulkListAction} className="tablenav bulk-actions">
          <input type="hidden" name="kind" value={config.kind} />
          <label>
            <span className="screen-reader-text">Bulk action</span>
            <select name="bulkAction" defaultValue="">
              <option value="">Bulk actions</option>
              <option value="show">Show on the site</option>
              <option value="hide">Hide from the site</option>
              {canDelete ? <option value="delete">Move to trash</option> : null}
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

      {visible.length === 0 ? (
        <div className="media-empty">
          <p>
            <strong>{items.length === 0 ? config.emptyTitle : "Nothing matches that search."}</strong>
          </p>
          <p>{items.length === 0 ? config.emptyText : "Clear the search box to see everything."}</p>
        </div>
      ) : (
        <ul className="team-grid" id="list-manager-grid">
          {rows.map((item, index) => (
            <li key={item.id} className={`team-card${item.enabled ? "" : " is-hidden"}`}>
              {canEdit || canDelete ? (
                <label className="team-card-check">
                  <input
                    type="checkbox"
                    checked={checked.includes(item.id)}
                    onChange={(e) => setChecked((prev) => (e.target.checked ? [...prev, item.id] : prev.filter((c) => c !== item.id)))}
                  />
                  <span className="screen-reader-text">Select {item.title}</span>
                </label>
              ) : null}

              <button type="button" className="team-card-main" onClick={() => canEdit && setEditing(item)}>
                {config.showImage ? (
                  <span className="team-card-photo is-wide">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image} alt={item.title} loading="lazy" />
                    ) : (
                      <span className="team-card-initials">{item.title.slice(0, 2).toUpperCase()}</span>
                    )}
                  </span>
                ) : null}
                <span className="team-card-body">
                  <span className="team-card-name">{item.title}</span>
                  <span className="team-card-role">{describeItem(config, item)}</span>
                  <span className="team-card-meta">
                    {item.enabled ? <span className="wp-badge wp-badge-good">Shown</span> : <span className="wp-badge wp-badge-warn">Hidden</span>}
                    {item.category ? <span className="wp-badge wp-badge-neutral">{item.category}</span> : null}
                    {item.region ? <span className="wp-badge wp-badge-info">{item.region}</span> : null}
                  </span>
                </span>
              </button>

              <div className="team-card-actions">
                {canEdit ? (
                  <>
                    <button type="button" className="button button-small" onClick={() => setEditing(item)}>
                      Edit
                    </button>
                    <form action={moveListItemAction}>
                      <input type="hidden" name="kind" value={config.kind} />
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="direction" value="up" />
                      <button type="submit" className="button button-small" aria-label={`Move ${item.title} up`} disabled={offset + index === 0 && !search}>
                        ↑
                      </button>
                    </form>
                    <form action={moveListItemAction}>
                      <input type="hidden" name="kind" value={config.kind} />
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="direction" value="down" />
                      <button type="submit" className="button button-small" aria-label={`Move ${item.title} down`}>
                        ↓
                      </button>
                    </form>
                    <form action={toggleListItemAction}>
                      <input type="hidden" name="kind" value={config.kind} />
                      <input type="hidden" name="id" value={item.id} />
                      <button type="submit" className="button button-small">
                        {item.enabled ? "Hide" : "Show"}
                      </button>
                    </form>
                  </>
                ) : null}
                <a className="button button-small" href={config.viewPath} target="_blank" rel="noreferrer">
                  View
                </a>
                {canDelete ? (
                  <button
                    type="button"
                    className="button button-small button-danger"
                    onClick={async () => {
                      if (!window.confirm(`Delete “${item.title}”?`)) return;
                      const data = new FormData();
                      data.set("kind", config.kind);
                      data.set("id", String(item.id));
                      await deleteListItemAction(data);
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
        noun={config.noun}
        nounPlural={config.plural}
        scrollTargetId="list-manager-grid"
      />

      {editing ? (
        <ListEditor
          key={editing.id || "new"}
          config={config}
          item={editing}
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

function ListEditor({
  config,
  item,
  canEdit,
  formAction,
  state,
  pending,
  onClose,
}: {
  config: ListConfig;
  item: ListItem;
  canEdit: boolean;
  formAction: (payload: FormData) => void;
  state: ActionState;
  pending: boolean;
  onClose: () => void;
}) {
  const extra = item.extra as { closing?: string; href?: string; status?: string; images?: string[] };
  const [draft, setDraft] = useState({
    title: item.title,
    summary: item.summary,
    body: item.body,
    image: item.image,
    category: item.category,
    region: item.region,
    url: item.url,
    date: item.date,
    closing: String(extra.closing || ""),
    href: String(extra.href || ""),
    status: String(extra.status || ""),
    images: Array.isArray(extra.images) ? extra.images.join("\n") : "",
    enabled: item.enabled,
    sortOrder: item.sortOrder,
  });
  const set = <K extends keyof typeof draft>(key: K, value: (typeof draft)[K]) => setDraft((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="media-detail-backdrop" onClick={onClose}>
      <aside className="media-detail collection-editor is-wide" role="dialog" aria-label={item.id ? `Edit ${item.title}` : config.addLabel} onClick={(e) => e.stopPropagation()}>
        <header className="media-detail-header">
          <h2>{item.id ? `Edit ${config.noun}` : config.addLabel}</h2>
          <button type="button" className="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>

        <form action={formAction} className="wp-form-body">
          <input type="hidden" name="kind" value={config.kind} />
          <input type="hidden" name="id" value={item.id || ""} />
          <input type="hidden" name="image" value={draft.image} />

          <label className="wp-field is-wide">
            <span className="wp-field-label">Title</span>
            <input className="regular-text" name="title" value={draft.title} onChange={(e) => set("title", e.target.value)} required disabled={!canEdit} />
          </label>

          <div className="form-table-grid">
            {config.showCategory ? (
              <label className="wp-field">
                <span className="wp-field-label">{config.categoryLabel}</span>
                <input className="regular-text" name="category" value={draft.category} onChange={(e) => set("category", e.target.value)} disabled={!canEdit} />
                <span className="description">{config.categoryHint}</span>
              </label>
            ) : null}
            {config.showRegion ? (
              <label className="wp-field">
                <span className="wp-field-label">{config.regionLabel}</span>
                <input className="regular-text" name="region" value={draft.region} onChange={(e) => set("region", e.target.value)} disabled={!canEdit} />
              </label>
            ) : null}
            {config.showDate ? (
              <label className="wp-field">
                <span className="wp-field-label">{config.dateLabel}</span>
                <input className="regular-text" name="date" value={draft.date} onChange={(e) => set("date", e.target.value)} placeholder="30 June 2026" disabled={!canEdit} />
              </label>
            ) : null}
            {config.showClosing ? (
              <label className="wp-field">
                <span className="wp-field-label">Closing date</span>
                <input className="regular-text" name="closing" value={draft.closing} onChange={(e) => set("closing", e.target.value)} placeholder="4th of January 2027" disabled={!canEdit} />
              </label>
            ) : null}
            {config.showStatus ? (
              <label className="wp-field">
                <span className="wp-field-label">Status</span>
                <input className="regular-text" name="status" value={draft.status} onChange={(e) => set("status", e.target.value)} placeholder="Ongoing" disabled={!canEdit} />
              </label>
            ) : null}
          </div>

          {config.showImage ? (
            <div className="wp-field is-wide">
              <span className="wp-field-label">{config.imageLabel}</span>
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
                  <input className="regular-text" type="text" value={draft.image} onChange={(e) => set("image", e.target.value)} disabled={!canEdit} />
                  <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {canEdit ? <MediaPickerButton onSelect={(url) => set("image", url)} label="Choose image" /> : null}
                    {draft.image && canEdit ? (
                      <button type="button" className="button" onClick={() => set("image", "")}>
                        Remove
                      </button>
                    ) : null}
                  </div>
                  <p className="description">Uploaded pictures are resized and compressed automatically.</p>
                </div>
              </div>
            </div>
          ) : null}

          {config.showSummary ? (
            <label className="wp-field is-wide">
              <span className="wp-field-label">{config.summaryLabel}</span>
              <textarea className="regular-text" name="summary" rows={3} value={draft.summary} onChange={(e) => set("summary", e.target.value)} disabled={!canEdit} />
            </label>
          ) : null}

          {config.showBody ? (
            <label className="wp-field is-wide">
              <span className="wp-field-label">{config.bodyLabel}</span>
              <textarea className="regular-text" name="body" rows={8} value={draft.body} onChange={(e) => set("body", e.target.value)} disabled={!canEdit} />
            </label>
          ) : null}

          <label className="wp-field is-wide">
            <span className="wp-field-label">{config.urlLabel}</span>
            <input className="regular-text" name="url" value={draft.url} onChange={(e) => set("url", e.target.value)} placeholder="https://…" disabled={!canEdit} />
            <span className="description">{config.urlHint}</span>
          </label>

          {config.showHref ? (
            <label className="wp-field is-wide">
              <span className="wp-field-label">Read more link</span>
              <input className="regular-text" name="href" value={draft.href} onChange={(e) => set("href", e.target.value)} placeholder="/blogs-and-articles/…" disabled={!canEdit} />
            </label>
          ) : null}

          {config.showImages ? (
            <label className="wp-field is-wide">
              <span className="wp-field-label">Photographs</span>
              <textarea className="regular-text" name="images" rows={6} value={draft.images} onChange={(e) => set("images", e.target.value)} disabled={!canEdit} placeholder={"https://…/photo-1.jpg\nhttps://…/photo-2.jpg"} />
              <span className="description">One image address per line. Use the Media library to upload photographs, then paste their addresses here.</span>
            </label>
          ) : null}

          <input type="hidden" name="sortOrder" value={draft.sortOrder} />
          <label className="wp-check">
            <input type="checkbox" name="enabled" checked={draft.enabled} onChange={(e) => set("enabled", e.target.checked)} disabled={!canEdit} /> Show this on the
            website
          </label>

          <Notice state={state} />

          <div className="wp-form-actions">
            <button type="submit" className="button button-primary" disabled={!canEdit || pending}>
              {pending ? "Saving…" : item.id ? "Save changes" : config.addLabel}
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
