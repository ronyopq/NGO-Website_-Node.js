"use client";

import { useState } from "react";
import { MediaPickerButton } from "@/components/admin/media/media-picker";

/** Logo and favicon fields with a live preview and a "choose from library" button. */
export function LogoFields({
  logoUrl,
  logoFooterUrl,
  faviconUrl,
  canEdit,
}: {
  logoUrl: string;
  logoFooterUrl: string;
  faviconUrl: string;
  canEdit: boolean;
}) {
  const [values, setValues] = useState({ logoUrl, logoFooterUrl, faviconUrl });

  const field = (key: keyof typeof values, label: string, hint: string) => (
    <div className="wp-field is-wide">
      <span className="wp-field-label">{label}</span>
      <div className="image-field">
        <span className="image-field-preview">
          {values[key] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={values[key]} alt="" />
          ) : (
            <span className="description">None</span>
          )}
        </span>
        <input
          className="regular-text"
          name={key}
          type="text"
          value={values[key]}
          onChange={(e) => setValues((prev) => ({ ...prev, [key]: e.target.value }))}
          placeholder="https://… or choose from the media library"
          disabled={!canEdit}
          style={{ flex: "1 1 220px" }}
        />
        {canEdit ? <MediaPickerButton onSelect={(url) => setValues((prev) => ({ ...prev, [key]: url }))} label="Choose image" /> : null}
      </div>
      <span className="description">{hint}</span>
    </div>
  );

  return (
    <div className="form-table-grid" style={{ marginTop: 16 }}>
      {field("logoUrl", "Main logo", "Shown in the white header at the top of every page.")}
      {field("logoFooterUrl", "Footer logo", "A light version that sits on the dark footer.")}
      {field("faviconUrl", "Favicon", "The small icon shown in the browser tab.")}
    </div>
  );
}
