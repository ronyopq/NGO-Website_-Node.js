"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { saveStoryAction } from "@/app/admin/actions";
import { duplicateStoryAction, trashStorySoftAction } from "@/app/admin/site-actions";
import { Notice } from "@/components/admin/kit";
import { MediaPickerButton } from "@/components/admin/media/media-picker";

/**
 * The WordPress post editor (`post.php`): title field, permalink line, content
 * and excerpt boxes on the left; Publish, Categories, Region, Featured Image and
 * Post Attributes meta boxes on the right.
 *
 * Two real submit buttons drive publishing — `publishMode=publish` and
 * `publishMode=submit` — so "Save Draft" and "Publish"/"Update" are genuine
 * server action calls rather than a decorative dropdown.
 */

export type EditorPost = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  category: string;
  country: string;
  imageUrl: string;
  author: string;
  featured: boolean;
  published: boolean;
  publishedAt: string | null;
  createdAt: string;
};

export function PostEditorForm({
  post,
  categories,
  countries,
  defaultAuthor,
  canPublish,
  canDelete,
  sitePath = "/blogs-and-articles",
}: {
  post: EditorPost | null;
  categories: string[];
  countries: string[];
  defaultAuthor: string;
  canPublish: boolean;
  canDelete: boolean;
  sitePath?: string;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(saveStoryAction, {});
  const [imageUrl, setImageUrl] = useState(post?.imageUrl ?? "");
  const [alt, setAlt] = useState("");

  const slugPreview = post?.slug ? `${sitePath}/${post.slug}` : "generated from the title when you save";

  return (
    <>
      <Notice state={state} />

      <form action={formAction} id="post">
        {post ? <input type="hidden" name="id" value={post.id} /> : null}

        <div id="poststuff">
          {/* ------------------------------------------------ main column */}
          <div className="post-editor-main">
            <div id="titlediv">
              <label className="wp-screen-reader-text" htmlFor="title">
                Title
              </label>
              <input id="title" name="title" type="text" defaultValue={post?.title ?? ""} placeholder="Add title" required autoComplete="off" />
            </div>

            <p id="edit-slug-box">
              <strong>Permalink:</strong>{" "}
              {post?.slug ? (
                <a href={`${sitePath}/${post.slug}`} target="_blank" rel="noreferrer">
                  {slugPreview}
                </a>
              ) : (
                <span>{slugPreview}</span>
              )}
            </p>

            <div className="postbox">
              <div className="postbox-header">
                <h2 className="hndle">Content</h2>
              </div>
              <div className="inside">
                <label className="wp-screen-reader-text" htmlFor="content-body">
                  Body
                </label>
                <textarea
                  id="content-body"
                  name="body"
                  className="wp-editor-area"
                  rows={16}
                  defaultValue={post?.body ?? ""}
                  placeholder="Write the story. Leave a blank line between paragraphs — each one becomes a paragraph on the website."
                />
                <p className="description">Plain text. Blank lines start a new paragraph on the public article page.</p>
              </div>
            </div>

            <div className="postbox">
              <div className="postbox-header">
                <h2 className="hndle">Excerpt</h2>
              </div>
              <div className="inside">
                <textarea name="excerpt" rows={3} defaultValue={post?.excerpt ?? ""} placeholder="Hand-written summary shown on the article cards and in search results." />
                <p className="description">Excerpts are optional. They are used in the article listing and as the search description.</p>
              </div>
            </div>
          </div>

          {/* ------------------------------------------------ side column */}
          <div className="post-editor-side">
            <div className="postbox" id="submitdiv">
              <div className="postbox-header">
                <h2 className="hndle">Publish</h2>
              </div>
              <div className="submitbox">
                <div className="misc-pub-section">
                  Status: <strong>{post ? (post.published ? "Published" : "Draft") : "New — not saved yet"}</strong>
                </div>
                <div className="misc-pub-section">
                  {post?.publishedAt && post.published ? (
                    <>
                      Published on: <strong>{post.publishedAt}</strong>
                    </>
                  ) : (
                    <>
                      Not published yet. Created: <strong>{post?.createdAt ?? "—"}</strong>
                    </>
                  )}
                </div>
                {canPublish ? null : (
                  <div className="misc-pub-section">
                    Your role cannot publish directly — the post is submitted to the approval workflow instead.
                  </div>
                )}
                <div id="major-publishing-actions">
                  <div className="delete-action">
                    {post && canDelete ? (
                      <button
                        type="button"
                        className="button-link-delete"
                        onClick={async () => {
                          if (!window.confirm(`Move “${post.title}” to the trash? You can restore it from Content → Trash.`)) return;
                          const data = new FormData();
                          data.set("id", String(post.id));
                          await trashStorySoftAction(data);
                          router.push("/admin/content?tab=posts");
                          router.refresh();
                        }}
                      >
                        Move to Trash
                      </button>
                    ) : null}
                    {post ? (
                      <button
                        type="button"
                        className="button-link-delete"
                        style={{ color: "var(--wp-blue)" }}
                        onClick={async () => {
                          const data = new FormData();
                          data.set("id", String(post.id));
                          await duplicateStoryAction(data);
                          router.push("/admin/content?tab=posts");
                          router.refresh();
                        }}
                      >
                        Duplicate
                      </button>
                    ) : null}
                  </div>
                  <div className="publishing-action">
                    {canPublish && (!post || !post.published) ? (
                      <button type="submit" name="publishMode" value="submit" className="button" disabled={pending}>
                        Save Draft
                      </button>
                    ) : null}
                    <button type="submit" name="publishMode" value={canPublish ? "publish" : "submit"} className="button button-primary" disabled={pending}>
                      {pending ? "Saving…" : !canPublish ? "Submit for Review" : post?.published ? "Update" : "Publish"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="postbox">
              <div className="postbox-header">
                <h2 className="hndle">Categories</h2>
              </div>
              <div className="inside">
                <ul className="categorychecklist">
                  {categories.map((category) => (
                    <li key={category}>
                      <label>
                        <input type="radio" name="category" value={category} defaultChecked={(post?.category ?? categories[0]) === category} /> {category}
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="postbox">
              <div className="postbox-header">
                <h2 className="hndle">Region</h2>
              </div>
              <div className="inside">
                <ul className="categorychecklist">
                  {countries.map((country) => (
                    <li key={country}>
                      <label>
                        <input type="radio" name="country" value={country} defaultChecked={(post?.country ?? countries[0]) === country} /> {country}
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="postbox">
              <div className="postbox-header">
                <h2 className="hndle">Featured Image</h2>
              </div>
              <div className="inside">
                {imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- external, admin-side preview of a user supplied URL
                  <img
                    src={imageUrl}
                    alt="Featured image preview"
                    style={{ width: "100%", height: 120, objectFit: "cover", border: "1px solid var(--wp-border-light)", marginBottom: 8 }}
                  />
                ) : (
                  <p className="description" style={{ marginTop: 0 }}>
                    No featured image set.
                  </p>
                )}
                <input type="hidden" name="imageUrl" value={imageUrl} />
                <div className="image-field" style={{ marginBottom: 8 }}>
                  <MediaPickerButton onSelect={(url) => setImageUrl(url)} label={imageUrl ? "Replace image" : "Set featured image"} className="button button-primary" />
                  {imageUrl ? (
                    <button type="button" className="button" onClick={() => setImageUrl("")}>
                      Remove image
                    </button>
                  ) : null}
                </div>
                <label className="wp-field">
                  <span className="wp-field-label">…or paste an image URL</span>
                  <input type="text" value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} placeholder="https://…" />
                  <span className="description">Pick from the Media Library, upload a new one straight from this screen, or paste an address. It is used on article cards and in social previews.</span>
                </label>
                {imageUrl ? (
                  <label className="wp-field">
                    <span className="wp-field-label">Alternative text</span>
                    <input type="text" value={alt} onChange={(event) => setAlt(event.target.value)} placeholder="Describe the image for screen readers" />
                    <span className="description">Helps visually impaired visitors and search engines.</span>
                  </label>
                ) : null}
              </div>
            </div>

            <div className="postbox">
              <div className="postbox-header">
                <h2 className="hndle">Post Attributes</h2>
              </div>
              <div className="inside">
                <label className="wp-field">
                  <span className="wp-field-label">Author</span>
                  <input name="author" type="text" defaultValue={post?.author ?? defaultAuthor} />
                </label>
                <label className="wp-field">
                  <span className="wp-field-label">Slug</span>
                  <input name="slug" type="text" defaultValue={post?.slug ?? ""} placeholder="leave blank to build it from the title" />
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
                  <input type="checkbox" name="featured" defaultChecked={post?.featured ?? false} /> Featured story
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Thumb-reachable publish bar on phones, like the WordPress app. */}
        <div className="wp-sticky-save wp-editor-sticky-bar">
          {post ? (
            <span className="description" style={{ marginRight: "auto" }}>
              {post.published ? "Published" : "Draft"}
            </span>
          ) : (
            <span className="description" style={{ marginRight: "auto" }}>
              New post
            </span>
          )}
          {canPublish && (!post || !post.published) ? (
            <button type="submit" name="publishMode" value="submit" className="button" disabled={pending}>
              Save Draft
            </button>
          ) : null}
          <button type="submit" name="publishMode" value={canPublish ? "publish" : "submit"} className="button button-primary" disabled={pending}>
            {pending ? "Saving…" : !canPublish ? "Submit" : post?.published ? "Update" : "Publish"}
          </button>
        </div>
      </form>
    </>
  );
}
