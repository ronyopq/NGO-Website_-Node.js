"use client";

import { useActionState, useMemo, useState } from "react";
import { Notice, btnGhost, btnPrimary, inputClass } from "@/components/admin/kit";
import {
  importSettingsAction,
  quickMaintenanceAction,
  resetSettingsFieldAction,
  saveSettingsGroupAction,
} from "@/app/admin/actions";
import type { ActionState } from "@/app/admin/actions";
import type { SettingField, SettingGroup } from "@/lib/admin/settings-schema";

type Values = Record<string, Record<string, unknown>>;

function same(a: unknown, b: unknown): boolean {
  if (typeof a === "number" || typeof b === "number") return Number(a) === Number(b);
  if (typeof a === "boolean" || typeof b === "boolean") return Boolean(a) === Boolean(b);
  return String(a ?? "") === String(b ?? "");
}

function FieldControl({
  field,
  value,
  defaultValue,
  disabled,
}: {
  field: SettingField;
  value: unknown;
  defaultValue: unknown;
  disabled: boolean;
}) {
  const changed = !same(value, defaultValue);
  const id = `f-${field.key}`;

  return (
    <div className={`wp-set-field${field.type === "textarea" ? " is-wide" : ""}${changed ? " is-changed" : ""}`}>
      <label htmlFor={id} className="wp-set-label">
        <span>{field.label}</span>
        {changed ? <em>changed</em> : null}
      </label>

      {field.type === "toggle" ? (
        <label className="wp-switch">
          <input id={id} type="checkbox" name={`${field.key}_bool`} defaultChecked={Boolean(value)} disabled={disabled} />
          <span className="wp-switch-track" aria-hidden="true">
            <span className="wp-switch-thumb" />
          </span>
          <span className="wp-switch-text">{Boolean(value) ? "On" : "Off"}</span>
        </label>
      ) : field.type === "select" ? (
        <select id={id} name={field.key} defaultValue={String(value ?? "")} disabled={disabled} className={inputClass}>
          {(field.options ?? []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : field.type === "textarea" ? (
        <textarea id={id} name={field.key} rows={3} defaultValue={String(value ?? "")} disabled={disabled} className={inputClass} placeholder={field.placeholder} />
      ) : (
        <input
          id={id}
          name={field.key}
          type={field.type === "number" ? "number" : field.type === "email" ? "email" : field.type === "url" ? "url" : "text"}
          defaultValue={String(value ?? "")}
          disabled={disabled}
          className={inputClass}
          min={field.min}
          max={field.max}
          step={field.step}
          placeholder={field.placeholder}
        />
      )}

      {field.hint ? <small className="wp-set-hint">{field.hint}</small> : null}
    </div>
  );
}

function GroupCard({
  schema,
  values,
  defaults,
  canManage,
  query,
}: {
  schema: SettingGroup;
  values: Record<string, unknown>;
  defaults: Record<string, unknown>;
  canManage: boolean;
  query: string;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveSettingsGroupAction, {});
  const [resetState, resetAction, resetting] = useActionState<ActionState, FormData>(resetSettingsFieldAction, {});

  const fields = useMemo(() => {
    if (!query.trim()) return schema.fields;
    const term = query.toLowerCase();
    return schema.fields.filter((f) => `${f.label} ${f.hint ?? ""} ${f.key}`.toLowerCase().includes(term));
  }, [schema.fields, query]);

  if (fields.length === 0) return null;

  const changedCount = schema.fields.filter((f) => !same(values[f.key], defaults[f.key])).length;

  return (
    <section className="postbox wp-set-card" id={`group-${schema.group}`}>
      <header className="wp-set-card-head">
        <div>
          <h2>
            {schema.title}
            {changedCount > 0 ? <span className="wp-set-badge">{changedCount} changed</span> : null}
          </h2>
          <p>{schema.description}</p>
        </div>
        <div className="wp-set-card-actions">
          {schema.moreHref ? (
            <a href={schema.moreHref} className="button">
              {schema.moreLabel}
            </a>
          ) : null}
          {canManage && changedCount > 0 ? (
            <button type="submit" formAction={resetAction} name="group" value={schema.group} className="button" disabled={resetting} title="Put every field in this card back to the value it shipped with.">
              {resetting ? "Resetting…" : "Reset card"}
            </button>
          ) : null}
        </div>
      </header>

      <Notice state={state} />
      <Notice state={resetState} />

      <div className="wp-set-fields">
        {fields.map((field) => (
          <FieldControl key={field.key} field={field} value={values[field.key]} defaultValue={defaults[field.key]} disabled={!canManage} />
        ))}
      </div>

      {canManage ? (
        <div className="wp-set-foot">
          <button type="submit" className={`button ${btnPrimary}`} disabled={pending}>
            {pending ? "Saving…" : `Save ${schema.title.toLowerCase()}`}
          </button>
        </div>
      ) : null}
    </section>
  );
}

export function SettingsEditor({
  groups,
  values,
  defaults,
  canManage,
  tab,
}: {
  groups: SettingGroup[];
  values: Values;
  defaults: Values;
  canManage: boolean;
  tab: string;
}) {
  const [query, setQuery] = useState("");
  const [maintState, maintAction, maintPending] = useActionState<ActionState, FormData>(quickMaintenanceAction, {});
  const [importState, importAction, importing] = useActionState<ActionState, FormData>(importSettingsAction, {});
  const [importText, setImportText] = useState("");
  const [importOpen, setImportOpen] = useState(false);

  // The saved maintenance switch is the one that counts (see src/lib/maintenance.ts).
  const maintenanceOn =
    values.maintenance?.enabled !== undefined && values.maintenance?.enabled !== null
      ? Boolean(values.maintenance?.enabled)
      : Boolean(values.system?.maintenanceMode);

  const visible = useMemo(() => groups.filter((g) => g.tab === tab), [groups, tab]);
  const searching = query.trim().length > 1;

  // Search looks through every tab, not just the open one.
  const searchGroups = useMemo(() => {
    if (!searching) return visible;
    const term = query.toLowerCase();
    return groups.filter((g) => g.fields.some((f) => `${f.label} ${f.hint ?? ""} ${f.key}`.toLowerCase().includes(term)));
  }, [searching, query, groups, visible]);

  const totalChanged = useMemo(
    () => groups.reduce((n, g) => n + g.fields.filter((f) => !same(values[g.group]?.[f.key], defaults[g.group]?.[f.key])).length, 0),
    [groups, values, defaults],
  );

  return (
    <div className="wp-settings">
      {/* live status banner */}
      <div className={`wp-maint-banner${maintenanceOn ? " is-on" : ""}`}>
        <Notice state={maintState} />
        <div className="wp-maint-banner-inner">
          <span className="wp-maint-dot" aria-hidden="true" />
          <div>
            <strong>{maintenanceOn ? "The website is in maintenance mode" : "The website is live"}</strong>
            <span>
              {maintenanceOn
                ? "Visitors see the maintenance screen on every page. You are seeing the real website because you are signed in."
                : "Visitors see the website normally. Switch maintenance mode on to show a designed holding screen instead."}
            </span>
          </div>
          {canManage ? (
            <form action={maintAction}>
              <input type="hidden" name="enabled" value={maintenanceOn ? "false" : "true"} />
              <button type="submit" className={`button ${maintenanceOn ? "" : "button-primary"}`} disabled={maintPending}>
                {maintPending ? "Working…" : maintenanceOn ? "Turn maintenance mode OFF" : "Turn maintenance mode ON"}
              </button>
            </form>
          ) : null}
        </div>
      </div>

      {/* search + summary */}
      <div className="wp-settings-bar">
        <input
          type="search"
          className="regular-text wp-settings-search"
          placeholder="Search every setting — try “email”, “cache”, “password”…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search settings"
        />
        <div className="wp-settings-meta">
          <span className="wp-settings-count">
            {totalChanged === 0 ? "Everything is at its original value" : `${totalChanged} setting${totalChanged === 1 ? "" : "s"} changed from the original`}
          </span>
          {canManage ? (
            <button type="button" className="button" onClick={() => setImportOpen((v) => !v)}>
              {importOpen ? "Close import" : "Import settings"}
            </button>
          ) : null}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- API download endpoint, not a page route */}
          <a href="/api/admin/export?kind=settings&format=json" className="button">
            Export settings
          </a>
        </div>
      </div>

      {importOpen && canManage ? (
        <div className="postbox wp-import-box">
          <Notice state={importState} />
          <h3>Import settings</h3>
          <p>
            Paste the contents of a file created by “Export settings”. Only the groups in that file are replaced — everything else is left alone.
          </p>
          <textarea
            rows={6}
            className={inputClass}
            value={importText}
            onChange={(event) => setImportText(event.target.value)}
            placeholder='{"identity": {"siteName": "…"}}'
          />
          <label className="wp-import-check">
            <input type="checkbox" name="skipMaintenance" defaultChecked /> Leave the maintenance switch alone (recommended)
          </label>
          <form action={importAction} className="wp-import-actions">
            <input type="hidden" name="payload" value={importText} />
            <input type="hidden" name="skipMaintenance" value="on" />
            <button type="submit" className={`button ${btnPrimary}`} disabled={importing || !importText.trim()}>
              {importing ? "Importing…" : "Import these settings"}
            </button>
            <button type="button" className={btnGhost} onClick={() => setImportText("")}>
              Clear
            </button>
          </form>
        </div>
      ) : null}

      {searching ? <p className="wp-settings-searchnote">Searching every tab for “{query}”.</p> : null}

      {searchGroups.length === 0 ? (
        <div className="postbox wp-settings-empty">
          <strong>Nothing matches “{query}”.</strong>
          <p>Try a shorter word, or clear the search to go back to the {tab} tab.</p>
          <button type="button" className="button" onClick={() => setQuery("")}>
            Clear the search
          </button>
        </div>
      ) : (
        searchGroups.map((schema) => (
          <GroupCard
            key={schema.group}
            schema={schema}
            values={values[schema.group] ?? {}}
            defaults={defaults[schema.group] ?? {}}
            canManage={canManage}
            query={searching ? query : ""}
          />
        ))
      )}
    </div>
  );
}
