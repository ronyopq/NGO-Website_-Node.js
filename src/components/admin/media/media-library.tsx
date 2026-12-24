"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { describeSaving, loadOptimiseOptions, prepareUploads } from "@/lib/image-optimise";

export type MediaCard = {
  id: number;
  url: string;
  filename: string;
  mimeType: string;
  size: number;
  width: number | null;
  height: number | null;
  alt: string;
  title: string;
  caption: string;
  folder: string;
  provider: string;
  uploadedByName: string;
  createdAt: string;
};

export type MediaLibraryProps = {
  items: MediaCard[];
  total: number;
  page: number;
  pages: number;
  stats: { total: number; images: number; documents: number; bytes: number; folders: string[] };
  storage: { provider: string; label: string; detail: string };
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  query: { search: string; kind: string; folder: string; view: string };
};

function humanSize(bytes: number): string {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isImage(item: { mimeType: string }) {
  return item.mimeType.startsWith("image/");
}

export function MediaLibrary({ items: initialItems, total, page, pages, stats, storage, canCreate, canEdit, canDelete, query }: MediaLibraryProps) {
  const router = useRouter();
  // The server is the source of truth; `overrides` only holds optimistic edits
  // made since the last refresh, so a router.refresh() always wins.
  const [overrides, setOverrides] = useState<Record<number, Partial<MediaCard>>>({});
  const [removed, setRemoved] = useState<number[]>([]);
  const items = initialItems.filter((item) => !removed.includes(item.id)).map((item) => ({ ...item, ...(overrides[item.id] ?? {}) }));
  const [view, setView] = useState(query.view === "list" ? "list" : "grid");
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState<number[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState<string>("");
  const [dragOver, setDragOver] = useState(false);
  const [message, setMessage] = useState<{ tone: "good" | "bad"; text: string } | null>(null);
  const [search, setSearch] = useState(query.search);
  const [urlOpen, setUrlOpen] = useState(false);
  const [urlValue, setUrlValue] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const current = items.find((i) => i.id === selected) ?? null;

  const navigate = useCallback(
    (next: Partial<{ search: string; kind: string; folder: string; page: number; view: string }>) => {
      const params = new URLSearchParams();
      const merged = { ...query, page, view, ...next };
      if (merged.search) params.set("s", String(merged.search));
      if (merged.kind && merged.kind !== "all") params.set("kind", String(merged.kind));
      if (merged.folder && merged.folder !== "all") params.set("folder", String(merged.folder));
      if (merged.page && Number(merged.page) > 1) params.set("page", String(merged.page));
      if (merged.view === "list") params.set("view", "list");
      router.push(`/admin/media${params.toString() ? `?${params}` : ""}`);
    },
    [query, page, view, router],
  );

  async function uploadFiles(fileList: FileList | File[]) {
    if (!canCreate) return;
    const files = Array.from(fileList);
    if (files.length === 0) return;
    setUploading(true);
    setMessage(null);
    try {
      // Pictures are resized and re-encoded in the browser first, so a 5 MB
      // photo off a phone becomes a few hundred kilobytes before it is sent.
      setUploadStage("Optimising…");
      const prepared = await prepareUploads(files, await loadOptimiseOptions());
      const body = new FormData();
      prepared.files.forEach((file) => body.append("files", file));
      setUploadStage("Uploading…");

      const response = await fetch("/api/admin/media", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) {
        setMessage({ tone: "bad", text: data.error || "The upload failed." });
      } else {
        const saving = prepared.savedBytes > 0 ? ` Images optimised: ${describeSaving(prepared)}` : "";
        setMessage({ tone: data.errors?.length ? "bad" : "good", text: [data.success + saving, ...(data.errors ?? [])].join(" ") });
        router.refresh();
      }
    } catch {
      setMessage({ tone: "bad", text: "The upload failed. Check your connection and try again." });
    } finally {
      setUploading(false);
      setUploadStage("");
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function addFromUrl() {
    if (!urlValue.trim()) return;
    setUploading(true);
    try {
      const response = await fetch("/api/admin/media", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlValue.trim() }),
      });
      const data = await response.json();
      if (!response.ok) setMessage({ tone: "bad", text: data.error || "Could not add that image." });
      else {
        setMessage({ tone: "good", text: data.success });
        setUrlValue("");
        setUrlOpen(false);
        router.refresh();
      }
    } finally {
      setUploading(false);
    }
  }

  async function saveDetails(id: number, patch: Partial<MediaCard>) {
    const response = await fetch(`/api/admin/media/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage({ tone: "bad", text: data.error || "Could not save." });
      return false;
    }
    setOverrides((prev) => ({
      ...prev,
      [id]: {
        alt: String(data.item.alt ?? ""),
        title: String(data.item.title ?? ""),
        caption: String(data.item.caption ?? ""),
        filename: String(data.item.filename ?? ""),
        folder: String(data.item.folder ?? "uploads"),
      },
    }));
    setMessage({ tone: "good", text: data.success });
    return true;
  }

  async function remove(id: number, force = false) {
    const response = await fetch(`/api/admin/media/${id}${force ? "?force=1" : ""}`, { method: "DELETE" });
    const data = await response.json();
    if (response.status === 409 && data.needsConfirm) {
      if (window.confirm(`${data.error}\n\n${(data.usage ?? []).map((u: { label: string }) => `• ${u.label}`).join("\n")}`)) {
        return remove(id, true);
      }
      return;
    }
    if (!response.ok) {
      setMessage({ tone: "bad", text: data.error || "Could not delete." });
      return;
    }
    setRemoved((prev) => [...prev, id]);
    setChecked((prev) => prev.filter((c) => c !== id));
    if (selected === id) setSelected(null);
    setMessage({ tone: "good", text: data.success });
  }

  async function bulkDelete() {
    if (checked.length === 0) return;
    if (!window.confirm(`Delete ${checked.length} file${checked.length === 1 ? "" : "s"} permanently?`)) return;
    for (const id of checked) await remove(id, true);
    setChecked([]);
  }

  async function replaceFile(id: number, file: File) {
    const body = new FormData();
    body.append("file", file);
    setUploading(true);
    try {
      const response = await fetch(`/api/admin/media/${id}`, { method: "PUT", body });
      const data = await response.json();
      if (!response.ok) setMessage({ tone: "bad", text: data.error || "Could not replace the file." });
      else {
        setMessage({ tone: "good", text: data.success });
        router.refresh();
      }
    } finally {
      setUploading(false);
    }
  }

  function copyUrl(url: string) {
    navigator.clipboard?.writeText(url).then(
      () => setMessage({ tone: "good", text: "URL copied to the clipboard." }),
      () => setMessage({ tone: "bad", text: "Could not copy — select the URL and copy it manually." }),
    );
  }

  return (
    <div
      className={`media-library ${dragOver ? "is-dragover" : ""}`}
      onDragOver={(e) => {
        if (!canCreate) return;
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        if (!canCreate) return;
        e.preventDefault();
        setDragOver(false);
        if (e.dataTransfer?.files?.length) uploadFiles(e.dataTransfer.files);
      }}
    >
      {message ? (
        <div role="status" className={`notice inline ${message.tone === "bad" ? "notice-error" : "notice-success"}`}>
          <p>{message.text}</p>
        </div>
      ) : null}

      <div className="media-toolbar">
        <div className="media-toolbar-left">
          {canCreate ? (
            <>
              <button type="button" className="button button-primary" onClick={() => fileRef.current?.click()} disabled={uploading}>
                {uploading ? uploadStage || "Uploading…" : "Add New"}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*,application/pdf"
                multiple
                hidden
                onChange={(e) => e.target.files && uploadFiles(e.target.files)}
              />
              <button type="button" className="button" onClick={() => setUrlOpen((v) => !v)}>
                Add from URL
              </button>
            </>
          ) : null}
          <span className="media-storage-note" title={storage.detail}>
            Stored in: <strong>{storage.label}</strong>
          </span>
        </div>

        <div className="media-toolbar-right">
          <form
            className="media-search"
            onSubmit={(e) => {
              e.preventDefault();
              navigate({ search, page: 1 });
            }}
          >
            <input
              type="search"
              className="regular-text"
              placeholder="Search media…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search media"
            />
            <button type="submit" className="button">
              Search
            </button>
          </form>
          <div className="media-view-toggle" role="group" aria-label="View">
            <button
              type="button"
              className={`button ${view === "grid" ? "button-primary" : ""}`}
              onClick={() => {
                setView("grid");
                navigate({ view: "grid" });
              }}
              aria-pressed={view === "grid"}
            >
              Grid
            </button>
            <button
              type="button"
              className={`button ${view === "list" ? "button-primary" : ""}`}
              onClick={() => {
                setView("list");
                navigate({ view: "list" });
              }}
              aria-pressed={view === "list"}
            >
              List
            </button>
          </div>
        </div>
      </div>

      {urlOpen ? (
        <div className="postbox media-url-box">
          <div className="inside">
            <label className="wp-field">
              <span className="wp-field-label">Image URL</span>
              <input
                className="regular-text"
                type="url"
                value={urlValue}
                onChange={(e) => setUrlValue(e.target.value)}
                placeholder="https://example.org/photo.jpg"
              />
              <span className="description">The image is referenced where it already lives — nothing is copied.</span>
            </label>
            <p className="media-url-actions">
              <button type="button" className="button button-primary" onClick={addFromUrl} disabled={uploading}>
                Add image
              </button>{" "}
              <button type="button" className="button" onClick={() => setUrlOpen(false)}>
                Cancel
              </button>
            </p>
          </div>
        </div>
      ) : null}

      <ul className="subsubsub media-filters">
        <li>
          <Link href="/admin/media" className={query.kind === "all" ? "current" : undefined}>
            All <span className="count">({stats.total})</span>
          </Link>
        </li>
        <li>
          <Link href="/admin/media?kind=image" className={query.kind === "image" ? "current" : undefined}>
            Images <span className="count">({stats.images})</span>
          </Link>
        </li>
        <li>
          <Link href="/admin/media?kind=document" className={query.kind === "document" ? "current" : undefined}>
            Documents <span className="count">({stats.documents})</span>
          </Link>
        </li>
        {stats.folders.length > 1 ? (
          <li className="media-folder-filter">
            <label>
              <span className="screen-reader-text">Folder</span>
              <select
                className="regular-text"
                value={query.folder}
                onChange={(e) => navigate({ folder: e.target.value, page: 1 })}
              >
                <option value="all">All folders</option>
                {stats.folders.map((folder) => (
                  <option key={folder} value={folder}>
                    {folder}
                  </option>
                ))}
              </select>
            </label>
          </li>
        ) : null}
      </ul>

      <div className="media-bulk">
        <span className="displaying-num">
          {total} item{total === 1 ? "" : "s"} · {humanSize(stats.bytes)}
        </span>
        {canDelete && checked.length > 0 ? (
          <button type="button" className="button button-danger" onClick={bulkDelete}>
            Delete {checked.length} selected
          </button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="media-empty">
          <p>
            <strong>No files found.</strong>
          </p>
          <p>
            {canCreate
              ? "Drag images anywhere on this screen, or tap “Add New” to upload from your phone or computer."
              : "Nothing has been uploaded yet."}
          </p>
        </div>
      ) : view === "grid" ? (
        <ul className="media-grid">
          {items.map((item) => (
            <li key={item.id} className={`media-tile ${selected === item.id ? "is-selected" : ""}`}>
              <button type="button" className="media-tile-button" onClick={() => setSelected(selected === item.id ? null : item.id)}>
                <span className="media-thumb">
                  {isImage(item) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.url} alt={item.alt || item.filename} loading="lazy" />
                  ) : (
                    <span className="media-file-ext">{(item.filename.split(".").pop() || "file").slice(0, 4).toUpperCase()}</span>
                  )}
                </span>
                <span className="media-tile-name">{item.title || item.filename}</span>
              </button>
              {canDelete ? (
                <label className="media-tile-check">
                  <input
                    type="checkbox"
                    checked={checked.includes(item.id)}
                    onChange={(e) => setChecked((prev) => (e.target.checked ? [...prev, item.id] : prev.filter((c) => c !== item.id)))}
                  />
                  <span className="screen-reader-text">Select {item.filename}</span>
                </label>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <div className="wp-table-wrap">
          <table className="wp-list-table widefat striped media-list-table">
            <thead>
              <tr>
                <th scope="col" className="check-column">
                  <span className="screen-reader-text">Select</span>
                </th>
                <th scope="col">File</th>
                <th scope="col">Type</th>
                <th scope="col">Size</th>
                <th scope="col">Uploaded</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="check-column" data-colname="Select">
                    <input
                      type="checkbox"
                      checked={checked.includes(item.id)}
                      onChange={(e) => setChecked((prev) => (e.target.checked ? [...prev, item.id] : prev.filter((c) => c !== item.id)))}
                    />
                  </td>
                  <td data-colname="File">
                    <div className="media-list-file">
                      <span className="media-list-thumb">
                        {isImage(item) ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.url} alt={item.alt || item.filename} loading="lazy" />
                        ) : (
                          <span className="media-file-ext">{(item.filename.split(".").pop() || "file").slice(0, 4).toUpperCase()}</span>
                        )}
                      </span>
                      <span>
                        <button type="button" className="link-button" onClick={() => setSelected(item.id)}>
                          <strong>{item.title || item.filename}</strong>
                        </button>
                        <br />
                        <span className="description">{item.filename}</span>
                      </span>
                    </div>
                  </td>
                  <td data-colname="Type">{item.mimeType}</td>
                  <td data-colname="Size">
                    {humanSize(item.size)}
                    {item.width && item.height ? ` · ${item.width}×${item.height}` : ""}
                  </td>
                  <td data-colname="Uploaded">
                    {new Date(item.createdAt).toLocaleDateString()}
                    {item.uploadedByName ? ` · ${item.uploadedByName}` : ""}
                  </td>
                  <td data-colname="Actions">
                    <div className="row-actions">
                      <button type="button" className="link-button" onClick={() => setSelected(item.id)}>
                        Edit
                      </button>
                      <button type="button" className="link-button" onClick={() => copyUrl(item.url)}>
                        Copy URL
                      </button>
                      <a href={item.url} target="_blank" rel="noreferrer">
                        View
                      </a>
                      {canDelete ? (
                        <button type="button" className="link-button is-danger" onClick={() => remove(item.id)}>
                          Delete
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 ? (
        <div className="tablenav">
          <span className="displaying-num">
            Page {page} of {pages}
          </span>
          <nav className="tablenav-pages" aria-label="Pagination">
            <button type="button" className="button" disabled={page <= 1} onClick={() => navigate({ page: page - 1 })}>
              ‹ Previous
            </button>
            <button type="button" className="button" disabled={page >= pages} onClick={() => navigate({ page: page + 1 })}>
              Next ›
            </button>
          </nav>
        </div>
      ) : null}

      {current ? (
        <MediaDetail
          key={current.id}
          item={current}
          canEdit={canEdit}
          canDelete={canDelete}
          onClose={() => setSelected(null)}
          onSave={(patch) => saveDetails(current.id, patch)}
          onDelete={() => remove(current.id)}
          onReplace={(file) => replaceFile(current.id, file)}
          onCopy={() => copyUrl(current.url)}
        />
      ) : null}
    </div>
  );
}

function MediaDetail({
  item,
  canEdit,
  canDelete,
  onClose,
  onSave,
  onDelete,
  onReplace,
  onCopy,
}: {
  item: MediaCard;
  canEdit: boolean;
  canDelete: boolean;
  onClose: () => void;
  onSave: (patch: Partial<MediaCard>) => Promise<boolean>;
  onDelete: () => void;
  onReplace: (file: File) => void;
  onCopy: () => void;
}) {
  const [alt, setAlt] = useState(item.alt);
  const [title, setTitle] = useState(item.title);
  const [caption, setCaption] = useState(item.caption);
  const [filename, setFilename] = useState(item.filename);
  const [folder, setFolder] = useState(item.folder);
  const [saving, setSaving] = useState(false);
  const replaceRef = useRef<HTMLInputElement>(null);

  return (
    <div className="media-detail-backdrop" onClick={onClose}>
      <aside
        className="media-detail"
        role="dialog"
        aria-label={`Details for ${item.filename}`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="media-detail-header">
          <h2>Attachment details</h2>
          <button type="button" className="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>

        <div className="media-detail-preview">
          {isImage(item) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.url} alt={item.alt || item.filename} />
          ) : (
            <a href={item.url} target="_blank" rel="noreferrer" className="button">
              Open {item.filename}
            </a>
          )}
        </div>

        <dl className="media-meta">
          <div>
            <dt>Uploaded</dt>
            <dd>{new Date(item.createdAt).toLocaleString()}</dd>
          </div>
          <div>
            <dt>File</dt>
            <dd>{item.filename}</dd>
          </div>
          <div>
            <dt>Type</dt>
            <dd>{item.mimeType}</dd>
          </div>
          <div>
            <dt>Size</dt>
            <dd>
              {humanSize(item.size)}
              {item.width && item.height ? ` · ${item.width} × ${item.height}px` : ""}
            </dd>
          </div>
          <div>
            <dt>Stored in</dt>
            <dd>{item.provider === "supabase" ? "Supabase Storage" : item.provider === "external" ? "External URL" : "Database"}</dd>
          </div>
        </dl>

        <div className="media-detail-fields">
          <label className="wp-field">
            <span className="wp-field-label">Alt text</span>
            <input className="regular-text" value={alt} onChange={(e) => setAlt(e.target.value)} disabled={!canEdit} />
            <span className="description">Read aloud by screen readers and shown when the image cannot load.</span>
          </label>
          <label className="wp-field">
            <span className="wp-field-label">Title</span>
            <input className="regular-text" value={title} onChange={(e) => setTitle(e.target.value)} disabled={!canEdit} />
          </label>
          <label className="wp-field">
            <span className="wp-field-label">Caption</span>
            <textarea className="regular-text" rows={3} value={caption} onChange={(e) => setCaption(e.target.value)} disabled={!canEdit} />
          </label>
          <label className="wp-field">
            <span className="wp-field-label">File name</span>
            <input className="regular-text" value={filename} onChange={(e) => setFilename(e.target.value)} disabled={!canEdit} />
          </label>
          <label className="wp-field">
            <span className="wp-field-label">Folder</span>
            <input className="regular-text" value={folder} onChange={(e) => setFolder(e.target.value)} disabled={!canEdit} />
          </label>
          <label className="wp-field">
            <span className="wp-field-label">File URL</span>
            <input className="regular-text" value={item.url} readOnly onFocus={(e) => e.currentTarget.select()} />
          </label>
        </div>

        <div className="media-detail-actions">
          {canEdit ? (
            <>
              <button
                type="button"
                className="button button-primary"
                disabled={saving}
                onClick={async () => {
                  setSaving(true);
                  await onSave({ alt, title, caption, filename, folder });
                  setSaving(false);
                }}
              >
                {saving ? "Saving…" : "Save details"}
              </button>{" "}
              <button type="button" className="button" onClick={() => replaceRef.current?.click()}>
                Replace file
              </button>
              <input
                ref={replaceRef}
                type="file"
                accept="image/*,application/pdf"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onReplace(file);
                }}
              />
            </>
          ) : null}
          <button type="button" className="button" onClick={onCopy}>
            Copy URL
          </button>
          <a className="button" href={item.url} target="_blank" rel="noreferrer">
            View file
          </a>
          {canDelete ? (
            <button type="button" className="button button-danger" onClick={onDelete}>
              Delete permanently
            </button>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
