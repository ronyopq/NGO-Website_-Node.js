"use client";

import { useActionState, useState } from "react";
import { resetPageAction, savePageAction, type ActionState } from "@/app/admin/pages-actions";
import { Notice } from "@/components/admin/kit";
import { MediaPickerButton } from "@/components/admin/media/media-picker";

/**
 * The editor behind admin → Pages.
 *
 * The page body is plain HTML using the same utility classes as the rest of the
 * site. That keeps the shipped design untouched and lets an administrator change
 * any word, picture or link on the page — with a live preview next to it.
 */
export function PageEditor({
  path,
  label,
  title,
  image,
  intro,
  html,
  shippedTitle,
  defaultBanner,
  ctaEnabled,
  edited,
  canEdit,
}: {
  path: string;
  label: string;
  title: string;
  image: string;
  intro: string;
  html: string;
  shippedTitle: string;
  defaultBanner: string;
  ctaEnabled: boolean;
  edited: boolean;
  canEdit: boolean;
}) {
  const [bannerTitle, setBannerTitle] = useState(title);
  const [bannerImage, setBannerImage] = useState(image);
  const [introLine, setIntroLine] = useState(intro);
  const [body, setBody] = useState(html);
  const [withCta, setWithCta] = useState(ctaEnabled);
  const [mode, setMode] = useState<"write" | "preview">("write");
  const [state, formAction, pending] = useActionState<ActionState, FormData>(savePageAction, {});

  const dirty = body !== html || bannerTitle !== title || bannerImage !== image || introLine !== intro || withCta !== ctaEnabled;

  return (
    <div className="page-editor">
      <form action={formAction} className="wp-form-body">
        <input type="hidden" name="path" value={path} />
        <input type="hidden" name="image" value={bannerImage} />

        <div className="form-table-grid">
          <label className="wp-field">
            <span className="wp-field-label">Banner title</span>
            <input
              className="regular-text"
              name="title"
              value={bannerTitle}
              onChange={(e) => setBannerTitle(e.target.value)}
              placeholder={shippedTitle}
              disabled={!canEdit}
            />
            <span className="description">Leave empty to keep “{shippedTitle}”.</span>
          </label>

          <label className="wp-field">
            <span className="wp-field-label">Intro line</span>
            <input className="regular-text" name="intro" value={introLine} onChange={(e) => setIntroLine(e.target.value)} disabled={!canEdit} />
            <span className="description">An optional sentence under the title.</span>
          </label>
        </div>

        <div className="wp-field is-wide">
          <span className="wp-field-label">Banner image</span>
          <div className="image-field">
            <span className="image-field-preview" style={{ width: 160, height: 92, flex: "0 0 160px" }}>
              {bannerImage || defaultBanner ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={bannerImage || defaultBanner} alt="" />
              ) : (
                <span className="description">None</span>
              )}
            </span>
            <div style={{ flex: "1 1 220px" }}>
              <input
                className="regular-text"
                type="text"
                value={bannerImage}
                onChange={(e) => setBannerImage(e.target.value)}
                placeholder={defaultBanner || "https://…"}
                disabled={!canEdit}
              />
              <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
                {canEdit ? <MediaPickerButton onSelect={(url) => setBannerImage(url)} label="Choose image" /> : null}
                {bannerImage && canEdit ? (
                  <button type="button" className="button" onClick={() => setBannerImage("")}>
                    Use the default banner
                  </button>
                ) : null}
              </div>
              <p className="description">A wide picture, at least 1600&nbsp;px across. Uploaded images are resized and compressed automatically.</p>
            </div>
          </div>
        </div>

        <div className="wp-field is-wide">
          <span className="wp-field-label">
            Page body
            <span className="wp-editor-tabs">
              <button type="button" className={`button button-small${mode === "write" ? " is-active" : ""}`} onClick={() => setMode("write")}>
                Code
              </button>
              <button type="button" className={`button button-small${mode === "preview" ? " is-active" : ""}`} onClick={() => setMode("preview")}>
                Preview
              </button>
            </span>
          </span>

          {mode === "write" ? (
            <>
              <textarea
                className="regular-text wp-code"
                name="html"
                rows={22}
                spellCheck={false}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                disabled={!canEdit}
              />
              <p className="description">
                The page is written in simple HTML using the site’s own classes. Change the words between the tags, or swap an image address for one
                from the <strong>Media</strong> library.
              </p>
            </>
          ) : (
            <>
              <div className="wp-page-preview" data-snapshot dangerouslySetInnerHTML={{ __html: body }} />
              <textarea className="regular-text" name="html" rows={1} value={body} readOnly hidden />
            </>
          )}
        </div>

        <label className="wp-check">
          <input type="checkbox" name="ctaEnabled" checked={withCta} onChange={(e) => setWithCta(e.target.checked)} disabled={!canEdit} /> Close the page
          with the green “Let’s get started” band
        </label>

        <Notice state={state} />
        {dirty ? (
          <p className="description" role="status">
            You have unsaved changes.
          </p>
        ) : null}

        <div className="wp-form-actions">
          <button type="submit" className="button button-primary" disabled={!canEdit || pending}>
            {pending ? "Saving…" : "Save page"}
          </button>
          <a className="button" href={path} target="_blank" rel="noreferrer">
            View {label}
          </a>
          {edited ? (
            <span className="description">This page is currently showing your own version.</span>
          ) : (
            <span className="description">This page is currently showing the original wording.</span>
          )}
        </div>
      </form>

      {edited && canEdit ? (
        <form action={resetPageAction} className="page-editor-reset">
          <input type="hidden" name="path" value={path} />
          <p className="description">Restoring the original discards the wording and banner you saved for this page.</p>
          <button
            type="submit"
            className="button button-danger"
            onClick={(event) => {
              if (!window.confirm("Restore the original version of this page? Your edits will be discarded.")) event.preventDefault();
            }}
          >
            Restore original
          </button>
        </form>
      ) : null}
    </div>
  );
}
