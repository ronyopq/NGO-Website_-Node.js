"use client";

import { useActionState, useState } from "react";
import { ClientPager, usePageSlice } from "@/components/client-pager";
import { useRouter } from "next/navigation";
import {
  bulkTeamAction,
  deleteTeamMemberAction,
  featureTeamMemberAction,
  importTeamAction,
  moveTeamMemberAction,
  saveTeamMemberAction,
  toggleTeamMemberAction,
  type ActionState,
} from "@/app/admin/team-actions";
import { Notice } from "@/components/admin/kit";
import { MediaPickerButton } from "@/components/admin/media/media-picker";

export type TeamRow = {
  id: number;
  name: string;
  slug: string;
  role: string;
  bio: string;
  image: string;
  country: string;
  group: string;
  email: string;
  linkedin: string;
  featured: boolean;
  enabled: boolean;
  sortOrder: number;
};

const blank = (): TeamRow => ({
  id: 0,
  name: "",
  slug: "",
  role: "",
  bio: "",
  image: "",
  country: "",
  group: "",
  email: "",
  linkedin: "",
  featured: false,
  enabled: true,
  sortOrder: 0,
});

export function TeamManager({
  members,
  countries,
  canCreate,
  canEdit,
  canDelete,
}: {
  members: TeamRow[];
  countries: string[];
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<TeamRow | null>(null);
  const [checked, setChecked] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 20;
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveTeamMemberAction, {});
  const [importState, importAction, importing] = useActionState<ActionState, FormData>(importTeamAction, {});

  const filtered = members.filter((m) => {
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return `${m.name} ${m.role} ${m.country}`.toLowerCase().includes(term);
  });

  const { rows, total, pages, page: currentPage } = usePageSlice(filtered, page, perPage);

  return (
    <div className="team-manager">
      <Notice state={importState} />

      <div className="wp-toolbar">
        <div className="wp-toolbar-left">
          {canCreate ? (
            <button type="button" className="button button-primary" onClick={() => setEditing(blank())}>
              + Add person
            </button>
          ) : null}
          {canCreate && members.length === 0 ? (
            <form action={importAction}>
              <button type="submit" className="button" disabled={importing}>
                {importing ? "Importing…" : "Import the current team"}
              </button>
            </form>
          ) : null}
          {canCreate && members.length > 0 ? (
            <form action={importAction}>
              <button type="submit" className="button" disabled={importing}>
                {importing ? "Importing…" : "Import missing people"}
              </button>
            </form>
          ) : null}
        </div>
        <div className="wp-toolbar-right">
          <input
            type="search"
            className="regular-text"
            placeholder="Search the team…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            aria-label="Search the team"
          />
        </div>
      </div>

      {canEdit || canDelete ? (
        <form action={bulkTeamAction} className="tablenav bulk-actions">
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

      {filtered.length === 0 ? (
        <div className="media-empty">
          <p>
            <strong>{members.length === 0 ? "No one has been added yet." : "Nobody matches that search."}</strong>
          </p>
          <p>
            {members.length === 0
              ? "Import the people already on the website, or add somebody new — photo, role and biography included."
              : "Clear the search box to see everybody."}
          </p>
        </div>
      ) : (
        <ul className="team-grid" id="team-manager-grid">
          {rows.map((member, index) => (
            <li key={member.id} className={`team-card${member.enabled ? "" : " is-hidden"}`}>
              {canEdit || canDelete ? (
                <label className="team-card-check">
                  <input
                    type="checkbox"
                    checked={checked.includes(member.id)}
                    onChange={(e) => setChecked((prev) => (e.target.checked ? [...prev, member.id] : prev.filter((c) => c !== member.id)))}
                  />
                  <span className="screen-reader-text">Select {member.name}</span>
                </label>
              ) : null}

              <button type="button" className="team-card-main" onClick={() => canEdit && setEditing(member)}>
                <span className="team-card-photo">
                  {member.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={member.image} alt={member.name} loading="lazy" />
                  ) : (
                    <span className="team-card-initials">{member.name.slice(0, 2).toUpperCase()}</span>
                  )}
                </span>
                <span className="team-card-body">
                  <span className="team-card-name">{member.name}</span>
                  <span className="team-card-role">{member.role || "No role set"}</span>
                  <span className="team-card-meta">
                    {member.country ? <span className="wp-badge wp-badge-neutral">{member.country}</span> : null}
                    {member.group ? <span className="wp-badge wp-badge-neutral">{member.group}</span> : null}
                    {member.featured ? <span className="wp-badge wp-badge-info">Leader</span> : null}
                    {member.enabled ? null : <span className="wp-badge wp-badge-warn">Hidden</span>}
                  </span>
                  <span className="team-card-bio">{member.bio ? `${member.bio.slice(0, 90)}${member.bio.length > 90 ? "…" : ""}` : "No biography yet"}</span>
                </span>
              </button>

              <div className="team-card-actions">
                {canEdit ? (
                  <>
                    <button type="button" className="button button-small" onClick={() => setEditing(member)}>
                      Edit
                    </button>
                    <form action={toggleTeamMemberAction}>
                      <input type="hidden" name="id" value={member.id} />
                      <button type="submit" className="button button-small">
                        {member.enabled ? "Hide" : "Show"}
                      </button>
                    </form>
                    <form action={featureTeamMemberAction}>
                      <input type="hidden" name="id" value={member.id} />
                      <button type="submit" className="button button-small">
                        {member.featured ? "Unfeature" : "Feature"}
                      </button>
                    </form>
                    <form action={moveTeamMemberAction}>
                      <input type="hidden" name="id" value={member.id} />
                      <input type="hidden" name="direction" value="up" />
                      <button type="submit" className="button button-small" aria-label={`Move ${member.name} up`} disabled={index === 0 && !search}>
                        ↑
                      </button>
                    </form>
                    <form action={moveTeamMemberAction}>
                      <input type="hidden" name="id" value={member.id} />
                      <input type="hidden" name="direction" value="down" />
                      <button type="submit" className="button button-small" aria-label={`Move ${member.name} down`}>
                        ↓
                      </button>
                    </form>
                  </>
                ) : null}
                {canDelete ? (
                  <button
                    type="button"
                    className="button button-small button-danger"
                    onClick={async () => {
                      if (!window.confirm(`Remove ${member.name} from the team?`)) return;
                      const data = new FormData();
                      data.set("id", String(member.id));
                      await deleteTeamMemberAction(data);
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
        noun="person"
        nounPlural="people"
        scrollTargetId="team-manager-grid"
      />

      {editing ? (
        <TeamEditor
          key={editing.id || "new"}
          member={editing}
          countries={countries}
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

function TeamEditor({
  member,
  countries,
  canEdit,
  formAction,
  state,
  pending,
  onClose,
}: {
  member: TeamRow;
  countries: string[];
  canEdit: boolean;
  formAction: (payload: FormData) => void;
  state: ActionState;
  pending: boolean;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<TeamRow>(member);
  const set = <K extends keyof TeamRow>(key: K, value: TeamRow[K]) => setDraft((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="media-detail-backdrop" onClick={onClose}>
      <aside className="media-detail team-editor" role="dialog" aria-label={member.id ? `Edit ${member.name}` : "Add a person"} onClick={(e) => e.stopPropagation()}>
        <header className="media-detail-header">
          <h2>{member.id ? `Edit ${member.name}` : "Add a person"}</h2>
          <button type="button" className="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>

        <form action={formAction} className="team-editor-form">
          <input type="hidden" name="id" value={draft.id || ""} />
          <input type="hidden" name="image" value={draft.image} />

          <div className="wp-field is-wide">
            <span className="wp-field-label">Photograph</span>
            <div className="image-field">
              <span className="image-field-preview" style={{ width: 120, height: 120, flex: "0 0 120px", borderRadius: "50%" }}>
                {draft.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={draft.image} alt="" />
                ) : (
                  <span className="description">None</span>
                )}
              </span>
              <div style={{ flex: "1 1 200px" }}>
                <input
                  className="regular-text"
                  type="text"
                  value={draft.image}
                  onChange={(e) => set("image", e.target.value)}
                  placeholder="https://… or choose from the library"
                  disabled={!canEdit}
                />
                <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {canEdit ? <MediaPickerButton onSelect={(url) => set("image", url)} label="Choose photograph" /> : null}
                  {draft.image && canEdit ? (
                    <button type="button" className="button" onClick={() => set("image", "")}>
                      Remove
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          <div className="form-table-grid">
            <label className="wp-field">
              <span className="wp-field-label">Full name</span>
              <input className="regular-text" name="name" value={draft.name} onChange={(e) => set("name", e.target.value)} required disabled={!canEdit} />
            </label>
            <label className="wp-field">
              <span className="wp-field-label">Role / designation</span>
              <input
                className="regular-text"
                name="role"
                value={draft.role}
                onChange={(e) => set("role", e.target.value)}
                placeholder="Executive Director – SAF Bangladesh"
                disabled={!canEdit}
              />
            </label>
            <label className="wp-field">
              <span className="wp-field-label">Country / office</span>
              <input className="regular-text" name="country" list="team-countries" value={draft.country} onChange={(e) => set("country", e.target.value)} disabled={!canEdit} />
              <datalist id="team-countries">
                {["Switzerland", "Bangladesh", "Kenya", "India", "Indonesia", ...countries].filter((v, i, a) => a.indexOf(v) === i).map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </label>
            <label className="wp-field">
              <span className="wp-field-label">Board / section</span>
              <input
                className="regular-text"
                name="group"
                list="team-groups"
                value={draft.group}
                onChange={(e) => set("group", e.target.value)}
                placeholder="Leadership Team, Executive Board, Advisory Board…"
                disabled={!canEdit}
              />
              <datalist id="team-groups">
                {["Leadership Team", "Executive Board", "Advisory Board", "Board of Directors", "Leadership"].map((g) => (
                  <option key={g} value={g} />
                ))}
              </datalist>
              <span className="description">Used to group the people on the country leadership pages.</span>
            </label>
            <label className="wp-field">
              <span className="wp-field-label">Order</span>
              <input
                className="regular-text"
                name="sortOrder"
                type="number"
                value={draft.sortOrder}
                onChange={(e) => set("sortOrder", Number(e.target.value))}
                disabled={!canEdit}
              />
              <span className="description">Lower numbers appear first.</span>
            </label>
            <label className="wp-field">
              <span className="wp-field-label">Email</span>
              <input className="regular-text" name="email" type="email" value={draft.email} onChange={(e) => set("email", e.target.value)} disabled={!canEdit} />
            </label>
            <label className="wp-field">
              <span className="wp-field-label">LinkedIn profile</span>
              <input className="regular-text" name="linkedin" type="text" value={draft.linkedin} onChange={(e) => set("linkedin", e.target.value)} disabled={!canEdit} />
            </label>
          </div>

          <label className="wp-field is-wide">
            <span className="wp-field-label">Biography</span>
            <textarea className="regular-text" name="bio" rows={8} value={draft.bio} onChange={(e) => set("bio", e.target.value)} disabled={!canEdit} />
            <span className="description">A couple of paragraphs. Blank lines start a new paragraph on the website.</span>
          </label>

          <input type="hidden" name="slug" value={draft.slug} />
          <div className="team-editor-flags">
            <label className="wp-check">
              <input type="checkbox" name="enabled" checked={draft.enabled} onChange={(e) => set("enabled", e.target.checked)} disabled={!canEdit} /> Show this person on the website
            </label>
            <label className="wp-check">
              <input type="checkbox" name="featured" checked={draft.featured} onChange={(e) => set("featured", e.target.checked)} disabled={!canEdit} /> Feature as a leader (shown above the team grid)
            </label>
          </div>

          <Notice state={state} />

          <div className="wp-form-actions">
            <button type="submit" className="button button-primary" disabled={!canEdit || pending}>
              {pending ? "Saving…" : draft.id ? "Save person" : "Add to the team"}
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
