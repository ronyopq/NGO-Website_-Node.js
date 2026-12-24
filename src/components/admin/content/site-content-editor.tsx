"use client";

import { useActionState, useMemo, useState } from "react";
import { resetSiteContentAction, saveSiteContentAction, type ActionState } from "@/app/admin/site-actions";
import { Notice } from "@/components/admin/kit";
import { MediaPickerButton } from "@/components/admin/media/media-picker";
import { CONTENT_SECTIONS, type FieldSpec, type RepeaterSpec, type SectionSpec } from "@/lib/admin/content-schema";

type Content = Record<string, any>;

function getPath(object: any, path: string): any {
  return path.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), object);
}

function setPath(object: any, path: string, value: unknown): any {
  const keys = path.split(".");
  const next = Array.isArray(object) ? [...object] : { ...(object ?? {}) };
  let cursor: any = next;
  keys.forEach((key, index) => {
    if (index === keys.length - 1) {
      cursor[key] = value;
    } else {
      cursor[key] = cursor[key] && typeof cursor[key] === "object" ? (Array.isArray(cursor[key]) ? [...cursor[key]] : { ...cursor[key] }) : {};
      cursor = cursor[key];
    }
  });
  return next;
}

/** `pages` is stored as an object keyed by path; the editor edits it as a list. */
function pagesToList(pages: Record<string, any>): Record<string, any>[] {
  return Object.entries(pages ?? {}).map(([path, value]) => ({ path, ...(value as Record<string, any>) }));
}
function listToPages(list: Record<string, any>[]): Record<string, any> {
  const out: Record<string, any> = {};
  list.forEach((item) => {
    const path = String(item.path ?? "").trim();
    if (!path) return;
    const { path: _ignored, ...rest } = item;
    void _ignored;
    out[path] = rest;
  });
  return out;
}

export function SiteContentEditor({ content, canEdit, canReset }: { content: Content; canEdit: boolean; canReset: boolean }) {
  const [sectionKey, setSectionKey] = useState(CONTENT_SECTIONS[0].key);
  const [draft, setDraft] = useState<Content>(content);
  const [dirty, setDirty] = useState<string[]>([]);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveSiteContentAction, {});
  const [resetState, resetAction, resetPending] = useActionState<ActionState, FormData>(resetSiteContentAction, {});

  const section = useMemo(() => CONTENT_SECTIONS.find((s) => s.key === sectionKey) ?? CONTENT_SECTIONS[0], [sectionKey]);

  function markDirty() {
    setDirty((prev) => (prev.includes(section.key) ? prev : [...prev, section.key]));
  }

  function updateField(fieldPath: string, value: unknown) {
    setDraft((prev) => setPath(prev, fieldPath, value));
    markDirty();
  }

  const sectionValue = getPath(draft, section.path);

  /** The payload the server action stores under settings.content[section]. */
  function buildPayload(): unknown {
    if (section.listPath === "social") return draft.social ?? [];
    if (section.listPath === "pages") return draft.pages ?? {};
    return sectionValue;
  }

  return (
    <div className="customizer">
      <div className="postbox">
        <div className="postbox-header">
          <h2 className="hndle">Choose what to edit</h2>
        </div>
        <div className="inside">
          <div className="customizer-nav">
            {CONTENT_SECTIONS.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`button ${item.key === sectionKey ? "button-primary" : ""}`}
                onClick={() => setSectionKey(item.key)}
                aria-pressed={item.key === sectionKey}
              >
                {item.label}
                {dirty.includes(item.key) ? " •" : ""}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="postbox">
        <div className="postbox-header">
          <h2 className="hndle">{section.label}</h2>
          <div className="postbox-actions">
            <a className="button" href="/" target="_blank" rel="noreferrer">
              View site
            </a>
          </div>
        </div>
        <div className="inside">
          <p className="description">{section.description}</p>

          {section.listPath === "social" ? (
            <Repeater
              spec={section.repeater!}
              items={Array.isArray(draft.social) ? draft.social : []}
              onChange={(items) => {
                setDraft((prev) => ({ ...prev, social: items }));
                markDirty();
              }}
              canEdit={canEdit}
            />
          ) : section.listPath === "pages" ? (
            <Repeater
              spec={section.repeater!}
              items={pagesToList(draft.pages ?? {})}
              onChange={(items) => {
                setDraft((prev) => ({ ...prev, pages: listToPages(items) }));
                markDirty();
              }}
              canEdit={canEdit}
            />
          ) : (
            <div className="customizer-section">
              <div className="form-table-grid">
                {section.fields.map((field) => (
                  <Field
                    key={field.key}
                    spec={field}
                    value={getPath(draft, `${section.path}.${field.key}`)}
                    onChange={(value) => updateField(`${section.path}.${field.key}`, value)}
                    disabled={!canEdit}
                  />
                ))}
              </div>

              {section.repeater ? (
                <Repeater
                  spec={section.repeater}
                  items={Array.isArray(sectionValue?.[section.repeater.key]) ? sectionValue[section.repeater.key] : []}
                  onChange={(items) => updateField(`${section.path}.${section.repeater!.key}`, items)}
                  canEdit={canEdit}
                />
              ) : null}
            </div>
          )}

          <Notice state={state} />
          <Notice state={resetState} />

          <div className="wp-sticky-save">
            {canReset ? (
              <form action={resetAction} onSubmit={(e) => !window.confirm(`Restore “${section.label}” to the wording that shipped with the site?`) && e.preventDefault()}>
                <input type="hidden" name="section" value={payloadKey(section)} />
                <button type="submit" className="button" disabled={resetPending}>
                  {resetPending ? "Restoring…" : "Restore defaults"}
                </button>
              </form>
            ) : null}
            <form action={formAction} onSubmit={() => setDirty((prev) => prev.filter((k) => k !== section.key))}>
              <input type="hidden" name="section" value={payloadKey(section)} />
              <input type="hidden" name="payload" value={JSON.stringify(buildPayload())} />
              <button type="submit" className="button button-primary" disabled={!canEdit || pending}>
                {pending ? "Saving…" : `Save ${section.label.replace(/^Homepage — /, "")}`}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

/** The dotted path the payload is stored under, e.g. `home.hero` or `social`. */
function payloadKey(section: SectionSpec): string {
  if (section.listPath === "social") return "social";
  return section.path;
}

function Field({ spec, value, onChange, disabled }: { spec: FieldSpec; value: unknown; onChange: (value: unknown) => void; disabled?: boolean }) {
  const id = `f-${spec.key}`;
  if (spec.type === "toggle") {
    return (
      <label className="wp-check" htmlFor={id}>
        <input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} disabled={disabled} />
        <span>{spec.label}</span>
      </label>
    );
  }

  if (spec.type === "image") {
    const url = String(value ?? "");
    return (
      <div className="wp-field" style={{ gridColumn: "1 / -1" }}>
        <span className="wp-field-label">{spec.label}</span>
        <div className="image-field">
          <span className="image-field-preview">
            {url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={url} alt="" />
            ) : (
              <span className="description">None</span>
            )}
          </span>
          <input
            id={id}
            className="regular-text"
            value={url}
            onChange={(e) => onChange(e.target.value)}
            placeholder={spec.placeholder ?? "https://…"}
            disabled={disabled}
            style={{ flex: "1 1 240px" }}
          />
          {disabled ? null : <MediaPickerButton onSelect={(picked) => onChange(picked)} label="Choose image" />}
          {url && !disabled ? (
            <button type="button" className="button" onClick={() => onChange("")}>
              Remove
            </button>
          ) : null}
        </div>
        {spec.hint ? <span className="description">{spec.hint}</span> : null}
      </div>
    );
  }

  if (spec.type === "textarea") {
    return (
      <label className="wp-field" htmlFor={id} style={{ gridColumn: "1 / -1" }}>
        <span className="wp-field-label">{spec.label}</span>
        <textarea id={id} className="regular-text" rows={spec.rows ?? 3} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} placeholder={spec.placeholder} disabled={disabled} />
        {spec.hint ? <span className="description">{spec.hint}</span> : null}
      </label>
    );
  }

  if (spec.type === "select") {
    return (
      <label className="wp-field" htmlFor={id}>
        <span className="wp-field-label">{spec.label}</span>
        <select id={id} className="regular-text" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
          {(spec.options ?? []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {spec.hint ? <span className="description">{spec.hint}</span> : null}
      </label>
    );
  }

  if (spec.type === "color") {
    return (
      <label className="wp-field" htmlFor={id}>
        <span className="wp-field-label">{spec.label}</span>
        <span className="color-field">
          <input id={id} type="color" value={String(value ?? "#000000")} onChange={(e) => onChange(e.target.value)} disabled={disabled} />
          <input className="regular-text" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} disabled={disabled} style={{ width: "120px" }} />
        </span>
        {spec.hint ? <span className="description">{spec.hint}</span> : null}
      </label>
    );
  }

  if (spec.type === "number") {
    return (
      <label className="wp-field" htmlFor={id}>
        <span className="wp-field-label">{spec.label}</span>
        <input id={id} type="number" step="any" className="regular-text" value={Number(value ?? 0)} onChange={(e) => onChange(Number(e.target.value))} disabled={disabled} />
        {spec.hint ? <span className="description">{spec.hint}</span> : null}
      </label>
    );
  }

  return (
    <label className="wp-field" htmlFor={id} style={spec.type === "url" ? { gridColumn: "1 / -1" } : undefined}>
      <span className="wp-field-label">{spec.label}</span>
      <input
        id={id}
        className="regular-text"
        type={spec.type === "url" ? "text" : "text"}
        value={String(value ?? "")}
        onChange={(e) => onChange(e.target.value)}
        placeholder={spec.placeholder}
        disabled={disabled}
      />
      {spec.hint ? <span className="description">{spec.hint}</span> : null}
    </label>
  );
}

function Repeater({
  spec,
  items,
  onChange,
  canEdit,
}: {
  spec: RepeaterSpec;
  items: Record<string, any>[];
  onChange: (items: Record<string, any>[]) => void;
  canEdit: boolean;
}) {
  function patch(index: number, key: string, value: unknown) {
    const next = items.map((item, i) => (i === index ? { ...item, [key]: value } : item));
    onChange(next);
  }
  function remove(index: number) {
    if (!window.confirm(`Delete this ${spec.itemLabel}?`)) return;
    onChange(items.filter((_, i) => i !== index));
  }
  function move(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange(next);
  }

  return (
    <div>
      <h3 style={{ margin: "16px 0 8px", fontSize: 14 }}>
        {spec.label} <span className="description">({items.length})</span>
      </h3>

      {items.length === 0 ? <p className="menu-drop-hint">Nothing here yet — add the first {spec.itemLabel} below.</p> : null}

      {items.map((item, index) => (
        <div key={index} className="repeater-item">
          <div className="repeater-item-head">
            <strong>
              {index + 1}. {String(item.title ?? item.name ?? item.label ?? item.path ?? `${spec.itemLabel}`)}
              {item.enabled === false ? <span className="description"> (hidden)</span> : null}
            </strong>
            {canEdit ? (
              <span className="repeater-actions">
                <button type="button" className="button button-small" onClick={() => move(index, -1)} aria-label="Move up">
                  ↑
                </button>
                <button type="button" className="button button-small" onClick={() => move(index, 1)} aria-label="Move down">
                  ↓
                </button>
                <button type="button" className="button button-small button-danger" onClick={() => remove(index)}>
                  Delete
                </button>
              </span>
            ) : null}
          </div>
          <div className="form-table-grid">
            {spec.fields.map((field) => (
              <Field key={field.key} spec={field} value={item[field.key]} onChange={(value) => patch(index, field.key, value)} disabled={!canEdit} />
            ))}
          </div>
        </div>
      ))}

      {canEdit ? (
        <button type="button" className="button" onClick={() => onChange([...items, { ...spec.newItem }])}>
          + Add {spec.itemLabel}
        </button>
      ) : null}
    </div>
  );
}
