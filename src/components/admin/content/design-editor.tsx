"use client";

import { useActionState, useState } from "react";
import { resetDesignAction, saveDesignAction, type ActionState } from "@/app/admin/site-actions";
import { Notice } from "@/components/admin/kit";
import { DESIGN_GROUPS } from "@/lib/admin/content-schema";
import type { FieldSpec } from "@/lib/admin/content-schema";

export function DesignEditor({ design, canEdit, canReset }: { design: Record<string, any>; canEdit: boolean; canReset: boolean }) {
  const [draft, setDraft] = useState<Record<string, any>>(design);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveDesignAction, {});
  const [resetState, resetAction, resetPending] = useActionState<ActionState, FormData>(resetDesignAction, {});

  function set(key: string, value: string) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="customizer">
      <div className="postbox">
        <div className="postbox-header">
          <h2 className="hndle">Live preview</h2>
          <div className="postbox-actions">
            <a className="button" href="/" target="_blank" rel="noreferrer">
              Open the website
            </a>
          </div>
        </div>
        <div className="inside">
          <div
            style={{
              border: `1px solid ${draft.borderColor}`,
              borderRadius: draft.borderRadius,
              background: draft.backgroundColor,
              padding: 20,
              fontFamily: `${draft.bodyFont}, system-ui, sans-serif`,
              color: draft.textColor,
            }}
          >
            <div style={{ background: draft.headerBackground, color: draft.headerTextColor, padding: "10px 14px", borderRadius: draft.borderRadius, marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between", border: `1px solid ${draft.borderColor}` }}>
              <strong style={{ color: draft.headerTextColor }}>{draft.headingFont} header</strong>
              <span
                style={{
                  background: draft.secondaryColor,
                  color: draft.buttonTextColor,
                  borderRadius: draft.buttonRadius,
                  padding: "8px 18px",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                Contact Us
              </span>
            </div>

            <h3
              style={{
                fontFamily: `${draft.headingFont}, system-ui, sans-serif`,
                color: draft.headingColor,
                fontWeight: Number(draft.headingWeight) || 700,
                letterSpacing: draft.headingLetterSpacing,
                fontSize: 26,
                margin: "0 0 8px",
              }}
            >
              Your headline looks like this
            </h3>
            <p style={{ color: draft.mutedColor, fontSize: draft.baseFontSize, lineHeight: draft.lineHeight, margin: "0 0 14px" }}>
              And this is what body text looks like across the website. <a style={{ color: draft.linkColor }}>Links use this colour.</a>
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <span style={{ background: draft.primaryColor, color: draft.buttonTextColor, borderRadius: draft.buttonRadius, padding: "10px 22px", fontWeight: 600, fontSize: 14 }}>
                Primary button
              </span>
              <span style={{ border: `2px solid ${draft.primaryColor}`, color: draft.primaryColor, borderRadius: draft.buttonRadius, padding: "8px 20px", fontWeight: 600, fontSize: 14 }}>
                Outline button
              </span>
              <span style={{ background: draft.accentColor, color: "#fff", borderRadius: draft.buttonRadius, padding: "10px 22px", fontWeight: 600, fontSize: 14 }}>
                Accent
              </span>
            </div>
            <div style={{ background: draft.surfaceColor, border: `1px solid ${draft.borderColor}`, borderRadius: draft.borderRadius, padding: 14, marginTop: 16, color: draft.textColor }}>
              A soft panel, used behind several sections.
            </div>
            <div style={{ background: draft.footerBackground, color: draft.footerTextColor, borderRadius: draft.borderRadius, padding: 14, marginTop: 12, fontSize: 13 }}>
              Footer preview
            </div>
          </div>
        </div>
      </div>

      {DESIGN_GROUPS.map((group) => (
        <section key={group.label} className="postbox">
          <div className="postbox-header">
            <h2 className="hndle">{group.label}</h2>
          </div>
          <div className="inside">
            <p className="description">{group.description}</p>
            <div className="form-table-grid">
              {group.fields.map((field) => (
                <DesignField key={field.key} spec={field} value={String(draft[field.key] ?? "")} onChange={(value) => set(field.key, value)} disabled={!canEdit} />
              ))}
            </div>
          </div>
        </section>
      ))}

      <Notice state={state} />
      <Notice state={resetState} />

      <div className="wp-sticky-save">
        {canReset ? (
          <form action={resetAction} onSubmit={(e) => !window.confirm("Reset every design setting back to the original theme?") && e.preventDefault()}>
            <button type="submit" className="button" disabled={resetPending}>
              {resetPending ? "Resetting…" : "Reset to original theme"}
            </button>
          </form>
        ) : null}
        <form action={formAction}>
          <input type="hidden" name="payload" value={JSON.stringify(draft)} />
          <button type="submit" className="button button-primary" disabled={!canEdit || pending}>
            {pending ? "Saving…" : "Save design"}
          </button>
        </form>
      </div>
    </div>
  );
}

function DesignField({ spec, value, onChange, disabled }: { spec: FieldSpec; value: string; onChange: (value: string) => void; disabled?: boolean }) {
  if (spec.type === "color") {
    return (
      <label className="wp-field">
        <span className="wp-field-label">{spec.label}</span>
        <span className="color-field">
          <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#000000"} onChange={(e) => onChange(e.target.value)} disabled={disabled} />
          <input className="regular-text" value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} style={{ width: "110px" }} />
        </span>
        {spec.hint ? <span className="description">{spec.hint}</span> : null}
      </label>
    );
  }
  if (spec.type === "textarea") {
    return (
      <label className="wp-field" style={{ gridColumn: "1 / -1" }}>
        <span className="wp-field-label">{spec.label}</span>
        <textarea className="regular-text" rows={spec.rows ?? 4} value={value} onChange={(e) => onChange(e.target.value)} placeholder={spec.placeholder} disabled={disabled} />
        {spec.hint ? <span className="description">{spec.hint}</span> : null}
      </label>
    );
  }
  if (spec.type === "select") {
    return (
      <label className="wp-field">
        <span className="wp-field-label">{spec.label}</span>
        <select className="regular-text" value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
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
  return (
    <label className="wp-field">
      <span className="wp-field-label">{spec.label}</span>
      <input className="regular-text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={spec.placeholder} disabled={disabled} />
      {spec.hint ? <span className="description">{spec.hint}</span> : null}
    </label>
  );
}
