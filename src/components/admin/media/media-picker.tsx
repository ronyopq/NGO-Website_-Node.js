"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { describeSaving, loadOptimiseOptions, prepareUploads } from "@/lib/image-optimise";

export type PickerImage = {
  id: number;
  url: string;
  filename: string;
  alt: string;
  title: string;
  mimeType: string;
};

/**
 * WordPress' "Choose from library" modal.
 *
 * Used by the post editor, the menu editor and every image field in the site
 * content editor. Uploads straight from the dialog, so a phone user never has
 * to leave the screen they are editing.
 */
export function MediaPicker({
  open,
  onClose,
  onSelect,
  title = "Choose an image",
  allowUrl = true,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string, item?: PickerImage) => void;
  title?: string;
  allowUrl?: boolean;
}) {
  const [items, setItems] = useState<PickerImage[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [stage, setStage] = useState("");
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [urlValue, setUrlValue] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async (term: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/media/library?q=${encodeURIComponent(term)}`);
      const data = await response.json();
      if (response.ok) setItems(data.items ?? []);
      else setError(data.error ?? "Could not load the media library.");
    } catch {
      setError("Could not load the media library.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch on open; every setState happens after an await, so no cascading render.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void (async () => {
      const response = await fetch(`/api/admin/media/library?q=`).catch(() => null);
      if (cancelled || !response) return;
      const data = await response.json().catch(() => ({}));
      if (cancelled) return;
      if (response.ok) {
        setItems(data.items ?? []);
        setError(null);
      } else {
        setError(data.error ?? "Could not load the media library.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open) return null;

  async function upload(files: FileList) {
    setUploading(true);
    setError(null);
    setSaved(null);
    try {
      // Resize and compress in the browser first — faster to send and lighter
      // for everyone who visits the site afterwards.
      setStage("Optimising…");
      const prepared = await prepareUploads(files, await loadOptimiseOptions());
      const body = new FormData();
      prepared.files.forEach((file) => body.append("files", file));
      setStage("Uploading…");

      const response = await fetch("/api/admin/media", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) setError(data.error ?? "The upload failed.");
      else {
        if (prepared.savedBytes > 0) setSaved(`Optimised: ${describeSaving(prepared)}`);
        await load(search);
      }
    } catch {
      setError("The upload failed.");
    } finally {
      setUploading(false);
      setStage("");
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="media-picker-backdrop" onClick={onClose}>
      <div className="media-picker" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <header className="media-picker-header">
          <h2>{title}</h2>
          <button type="button" className="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>

        <div className="media-picker-body">
          <div className="media-toolbar">
            <div className="media-toolbar-left">
              <button type="button" className="button button-primary" onClick={() => fileRef.current?.click()} disabled={uploading}>
                {uploading ? stage || "Uploading…" : "Upload images"}
              </button>
              <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => e.target.files && upload(e.target.files)} />
            </div>
            <div className="media-toolbar-right">
              <form
                className="media-search"
                onSubmit={(e) => {
                  e.preventDefault();
                  void load(search);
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
            </div>
          </div>

          {error ? (
            <div className="notice inline notice-error">
              <p>{error}</p>
            </div>
          ) : null}
          {saved ? (
            <div className="notice inline notice-success">
              <p>{saved}</p>
            </div>
          ) : null}

          {loading ? (
            <p className="description">Loading…</p>
          ) : items.length === 0 ? (
            <p className="menu-drop-hint">No images yet. Tap “Upload images” to add one from your phone.</p>
          ) : (
            <ul className="media-grid">
              {items.map((item) => (
                <li key={item.id} className="media-tile">
                  <button
                    type="button"
                    className="media-tile-button"
                    onClick={() => {
                      onSelect(item.url, item);
                      onClose();
                    }}
                  >
                    <span className="media-thumb">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.url} alt={item.alt || item.filename} loading="lazy" />
                    </span>
                    <span className="media-tile-name">{item.title || item.filename}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {allowUrl ? (
          <footer className="media-picker-footer">
            <label className="wp-field" style={{ flex: "1 1 260px" }}>
              <span className="wp-field-label">…or paste an image URL</span>
              <input className="regular-text" value={urlValue} onChange={(e) => setUrlValue(e.target.value)} placeholder="https://…" />
            </label>
            <button
              type="button"
              className="button"
              onClick={() => {
                if (!urlValue.trim()) return;
                onSelect(urlValue.trim());
                setUrlValue("");
                onClose();
              }}
            >
              Use this URL
            </button>
          </footer>
        ) : null}
      </div>
    </div>
  );
}

/** A button that opens the picker — the usual way an image field is edited. */
export function MediaPickerButton({
  onSelect,
  label = "Choose image",
  className = "button",
  title,
}: {
  onSelect: (url: string) => void;
  label?: string;
  className?: string;
  title?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {label}
      </button>
      <MediaPicker open={open} onClose={() => setOpen(false)} onSelect={(url) => onSelect(url)} title={title} />
    </>
  );
}
