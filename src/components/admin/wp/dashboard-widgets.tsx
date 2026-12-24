"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { quickDraftAction, saveDashboardWidgetsAction } from "@/app/admin/actions";
import { Notice } from "@/components/admin/kit";
import { WpIcon } from "@/components/admin/wp/icons";

/**
 * The interactive parts of the WordPress dashboard: the Screen Options / Help
 * tabs at the top right, the dismissible welcome panel, and Quick Draft.
 */

export type DashboardWidgetOption = { key: string; label: string };

export function ScreenMeta({ widgets, enabled }: { widgets: DashboardWidgetOption[]; enabled: string[] }) {
  const [open, setOpen] = useState<"options" | "help" | null>(null);
  const [state, action, pending] = useActionState(saveDashboardWidgetsAction, {});

  return (
    <>
      <div className="screen-meta-links">
        <button type="button" aria-expanded={open === "options"} onClick={() => setOpen((v) => (v === "options" ? null : "options"))}>
          Screen Options
        </button>
        <button type="button" aria-expanded={open === "help"} onClick={() => setOpen((v) => (v === "help" ? null : "help"))}>
          Help
        </button>
      </div>

      {open === "options" ? (
        <div className="screen-meta-panel">
          <h5>Screen elements</h5>
          <p>Choose which boxes are shown on this screen. Your choice is stored against your own account.</p>
          <form action={action}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 20px", margin: "10px 0 12px" }}>
              {widgets.map((widget) => (
                <label key={widget.key} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <input type="checkbox" name="widgets" value={widget.key} defaultChecked={enabled.includes(widget.key)} />
                  {widget.label}
                </label>
              ))}
            </div>
            <Notice state={state} />
            <button type="submit" className="button button-primary button-small" disabled={pending}>
              {pending ? "Applying…" : "Apply"}
            </button>
          </form>
        </div>
      ) : null}

      {open === "help" ? (
        <div className="screen-meta-panel">
          <h5>Overview</h5>
          <p>
            This screen gives you an at-a-glance summary of everything happening on the website: how much content is published,
            what is waiting for review, and the health of the database and runtime.
          </p>
          <h5>Quick Draft</h5>
          <p>Use the Quick Draft box to save an idea as a draft post. Drafts wait under Content → All Posts until an editor publishes them.</p>
          <h5>More</h5>
          <ul>
            <li>
              <Link href="/admin/content?tab=posts&new=1">Write a new post</Link>
            </li>
            <li>
              <Link href="/admin/approvals">Review the approval queue</Link>
            </li>
            <li>
              <Link href="/admin/system">Open Site Health</Link>
            </li>
            <li>
              <Link href="/admin/profile">Change your personal preferences</Link>
            </li>
          </ul>
        </div>
      ) : null}
    </>
  );
}

export function WelcomePanel({
  firstName,
  siteName,
  canCreatePost,
  canAppearance,
  canSettings,
}: {
  firstName: string;
  siteName: string;
  canCreatePost: boolean;
  canAppearance: boolean;
  canSettings: boolean;
}) {
  const [hidden, setHidden] = useState(true);

  /* eslint-disable-next-line react-hooks/set-state-in-effect -- dismissal is a client-only preference restored after hydration */
  useEffect(() => setHidden(window.localStorage.getItem("saf_admin_welcome") === "1"), []);

  if (hidden) return null;

  function dismiss() {
    window.localStorage.setItem("saf_admin_welcome", "1");
    setHidden(true);
  }

  return (
    <div className="welcome-panel">
      <h2>Welcome to {siteName}</h2>
      <p className="about-description">
        You are signed in as {firstName}. From this dashboard you can publish stories, look after the structured content of the
        website, review submissions and keep an eye on the health of the site.
      </p>
      <div className="welcome-panel-column-container">
        <div className="welcome-panel-column">
          <h3>Get Started</h3>
          <ul>
            {canCreatePost ? (
              <li>
                <Link href="/admin/content?tab=posts&new=1">
                  <WpIcon name="edit" size={16} /> Write your first post
                </Link>
              </li>
            ) : null}
            <li>
              <Link href="/admin/site-map">
                <WpIcon name="post" size={16} /> Everything on your website
              </Link>
            </li>
            <li>
              <Link href="/">
                <WpIcon name="visit" size={16} /> View the website
              </Link>
            </li>
            <li>
              <Link href="/admin/profile">
                <WpIcon name="welcome" size={16} /> Edit your profile
              </Link>
            </li>
          </ul>
        </div>
        <div className="welcome-panel-column">
          <h3>Next Steps</h3>
          <ul>
            {canAppearance ? (
              <li>
                <Link href="/admin/site-content">
                  <WpIcon name="appearance" size={16} /> Edit homepage content
                </Link>
              </li>
            ) : null}
            <li>
              <Link href="/admin/site-text">
                <WpIcon name="edit" size={16} /> Change the website wording
              </Link>
            </li>
            <li>
              <Link href="/admin/team">
                <WpIcon name="users" size={16} /> Our Leadership &amp; team
              </Link>
            </li>
            <li>
              <Link href="/admin/partners">
                <WpIcon name="star" size={16} /> Donors &amp; partners
              </Link>
            </li>
            {canAppearance ? (
              <li>
                <Link href="/admin/design">
                  <WpIcon name="appearance" size={16} /> Customise theme &amp; layout
                </Link>
              </li>
            ) : null}
            {canSettings ? (
              <li>
                <Link href="/admin/settings">
                  <WpIcon name="settings" size={16} /> Configure site settings
                </Link>
              </li>
            ) : null}
            <li>
              <Link href="/admin/approvals">
                <WpIcon name="comments" size={16} /> Review pending approvals
              </Link>
            </li>
          </ul>
        </div>
        <div className="welcome-panel-column">
          <h3>More Actions</h3>
          <ul>
            <li>
              <Link href="/admin/users">
                <WpIcon name="users" size={16} /> Manage users &amp; roles
              </Link>
            </li>
            <li>
              <Link href="/admin/backups">
                <WpIcon name="backup" size={16} /> Backup &amp; restore
              </Link>
            </li>
            <li>
              <Link href="/admin/system">
                <WpIcon name="performance" size={16} /> Check site health
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="welcome-panel-dismiss">
        <button type="button" className="button-link-delete" onClick={dismiss}>
          Dismiss
        </button>
      </p>
    </div>
  );
}

export function QuickDraftForm({ categories, countries }: { categories: string[]; countries: string[] }) {
  const [state, action, pending] = useActionState(quickDraftAction, {});

  return (
    <form action={action}>
      <div className="wp-field">
        <label htmlFor="quick-title">Title</label>
        <input id="quick-title" name="title" type="text" placeholder="What is the story about?" />
      </div>
      <div className="wp-field">
        <label htmlFor="quick-body">What&apos;s on your mind?</label>
        <textarea id="quick-body" name="body" rows={3} placeholder="Jot down the idea — you can finish it later." />
      </div>
      <div className="wp-field" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <label style={{ display: "block" }}>
          <span className="wp-field-label">Category</span>
          <select name="category" defaultValue={categories[0] ?? "Blog"}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label style={{ display: "block" }}>
          <span className="wp-field-label">Region</span>
          <select name="country" defaultValue={countries[0] ?? "Global"}>
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Notice state={state} />
      <p style={{ marginTop: 4 }}>
        <button type="submit" className="button" disabled={pending}>
          {pending ? "Saving…" : "Save Draft"}
        </button>
      </p>
    </form>
  );
}
