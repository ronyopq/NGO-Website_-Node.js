import "server-only";
import { cache } from "react";
import { DEFAULT_SETTINGS, getSettings } from "@/lib/admin/settings";

/**
 * Design tokens for the public website.
 *
 * Everything here is editable under Appearance → Design in the admin. The
 * values are emitted as CSS custom properties on `:root`, plus a small
 * override block that re-points the Tailwind theme variables the site already
 * uses — so changing "brand colour" in the admin really does repaint the site.
 */

export type DesignSettings = {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  headingColor: string;
  mutedColor: string;
  borderColor: string;
  headerBackground: string;
  headerTextColor: string;
  topBarBackground: string;
  topBarTextColor: string;
  footerBackground: string;
  footerTextColor: string;
  buttonTextColor: string;
  linkColor: string;
  headingFont: string;
  bodyFont: string;
  baseFontSize: string;
  headingWeight: string;
  headingLetterSpacing: string;
  lineHeight: string;
  containerWidth: string;
  sectionSpacing: string;
  headerHeight: string;
  logoHeight: string;
  borderRadius: string;
  buttonRadius: string;
  buttonStyle: string;
  cardShadow: string;
  customCss: string;
  customHeadHtml: string;
};

export const getDesign = cache(async (): Promise<DesignSettings> => {
  try {
    const config = await getSettings();
    return config.design as unknown as DesignSettings;
  } catch {
    return DEFAULT_SETTINGS.design as unknown as DesignSettings;
  }
});

/** Only allow characters that cannot break out of a CSS declaration. */
function safe(value: string, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return /[;{}<>]/.test(trimmed) ? fallback : trimmed;
}

const SHADOWS: Record<string, string> = {
  none: "none",
  soft: "0 8px 30px rgb(15 23 42 / 0.06)",
  medium: "0 12px 40px rgb(15 23 42 / 0.10)",
  strong: "0 18px 60px rgb(15 23 42 / 0.18)",
};

/**
 * The stylesheet injected into every public page.
 *
 * Only values that differ from what the site shipped with are emitted, so an
 * untouched admin renders a byte-for-byte identical design. The `:root`
 * variables are always emitted — they are inert until something reads them.
 */
export function designCss(design: DesignSettings): string {
  const base = DEFAULT_SETTINGS.design as unknown as DesignSettings;
  const d = design;
  const v = (value: string, fallback: string) => safe(value, fallback);
  const changed = (key: keyof DesignSettings) => v(d[key], base[key]) !== base[key];

  const vars = [
    `--saf-primary:${v(d.primaryColor, "#971512")}`,
    `--saf-secondary:${v(d.secondaryColor, "#236C5A")}`,
    `--saf-accent:${v(d.accentColor, "#39B295")}`,
    `--saf-bg:${v(d.backgroundColor, "#FFFFFF")}`,
    `--saf-surface:${v(d.surfaceColor, "#FAF9F5")}`,
    `--saf-text:${v(d.textColor, "#1C1917")}`,
    `--saf-heading:${v(d.headingColor, "#1C1917")}`,
    `--saf-muted:${v(d.mutedColor, "#5B5755")}`,
    `--saf-border:${v(d.borderColor, "#EBEAEA")}`,
    `--saf-header-bg:${v(d.headerBackground, "#FFFFFF")}`,
    `--saf-header-text:${v(d.headerTextColor, "#1C1917")}`,
    `--saf-topbar-bg:${v(d.topBarBackground, "#151312")}`,
    `--saf-topbar-text:${v(d.topBarTextColor, "#EDE9E4")}`,
    `--saf-footer-bg:${v(d.footerBackground, "#151312")}`,
    `--saf-footer-text:${v(d.footerTextColor, "#D8D2CB")}`,
    `--saf-button-text:${v(d.buttonTextColor, "#FFFFFF")}`,
    `--saf-link:${v(d.linkColor, "#971512")}`,
    `--saf-heading-font:${v(d.headingFont, "Poppins")},var(--font-poppins-face),sans-serif`,
    `--saf-body-font:${v(d.bodyFont, "Poppins")},var(--font-poppins-face),sans-serif`,
    `--saf-base-size:${v(d.baseFontSize, "16px")}`,
    `--saf-heading-weight:${v(d.headingWeight, "700")}`,
    `--saf-heading-tracking:${v(d.headingLetterSpacing, "-0.01em")}`,
    `--saf-line-height:${v(d.lineHeight, "1.7")}`,
    `--saf-container:${v(d.containerWidth, "1440px")}`,
    `--saf-section-space:${v(d.sectionSpacing, "100px")}`,
    `--saf-logo-height:${v(d.logoHeight, "52px")}`,
    `--saf-radius:${v(d.borderRadius, "8px")}`,
    `--saf-button-radius:${v(d.buttonRadius, "9999px")}`,
    `--saf-card-shadow:${SHADOWS[d.cardShadow] ?? SHADOWS.soft}`,
  ];

  const rules: string[] = [];
  if (changed("backgroundColor")) rules.push(`body{background-color:var(--saf-bg)}`);
  if (changed("textColor")) rules.push(`body{color:var(--saf-text)}`);
  if (changed("bodyFont")) rules.push(`body{font-family:var(--saf-body-font)}`);
  if (changed("baseFontSize")) rules.push(`body{font-size:var(--saf-base-size)}`);
  if (changed("lineHeight")) rules.push(`body{line-height:var(--saf-line-height)}`);
  if (changed("headingColor")) rules.push(`h1,h2,h3,h4,h5,h6{color:var(--saf-heading)}`);
  if (changed("headingFont")) rules.push(`h1,h2,h3,h4,h5,h6{font-family:var(--saf-heading-font)}`);
  if (changed("headingWeight")) rules.push(`h1,h2,h3,h4,h5,h6{font-weight:var(--saf-heading-weight)}`);
  if (changed("headingLetterSpacing")) rules.push(`h1,h2,h3,h4,h5,h6{letter-spacing:var(--saf-heading-tracking)}`);
  if (changed("containerWidth")) rules.push(`.site-container{max-width:var(--saf-container)}`);
  if (changed("surfaceColor")) rules.push(`.bg-surface{background-color:var(--saf-surface)}`);
  if (changed("footerBackground")) rules.push(`.bg-surface-dark{background-color:var(--saf-footer-bg)}`, `footer{background-color:var(--saf-footer-bg)}`);
  if (changed("footerTextColor")) rules.push(`footer,footer p,footer a{color:var(--saf-footer-text)}`);
  if (changed("primaryColor"))
    rules.push(
      `.bg-red-600{background-color:var(--saf-primary)}`,
      `.text-red-600{color:var(--saf-primary)}`,
      `.stroke-red-600{stroke:var(--saf-primary)}`,
      `.border-red-600{border-color:var(--saf-primary)}`,
      `.border-b-red-600{border-color:var(--saf-primary)}`,
    );
  if (changed("secondaryColor"))
    rules.push(
      `.bg-green-800,.bg-green-900{background-color:var(--saf-secondary)}`,
      `.bg-\\[\\#236C5A\\]{background-color:var(--saf-secondary)}`,
      `.hover\\:bg-\\[\\#236C5A\\]\\/80:hover{background-color:var(--saf-secondary)}`,
    );
  if (changed("accentColor")) rules.push(`.bg-\\[\\#3FC4A4\\]{background-color:var(--saf-accent)}`);
  if (changed("headingColor")) rules.push(`.text-gray-800{color:var(--saf-heading)}`);
  if (changed("mutedColor")) rules.push(`.text-gray-400{color:var(--saf-muted)}`);
  if (changed("borderColor")) rules.push(`.border-gray-50{border-color:var(--saf-border)}`);
  if (changed("headerBackground")) rules.push(`header .site-container{background-color:var(--saf-header-bg)}`);
  if (changed("headerTextColor")) rules.push(`header nav a{color:var(--saf-header-text)}`);
  if (changed("topBarBackground")) rules.push(`.site-topbar{background-color:var(--saf-topbar-bg)}`);
  if (changed("buttonRadius")) rules.push(`.rounded-full.site-btn{border-radius:var(--saf-button-radius)}`);
  if (changed("linkColor")) rules.push(`.prose a,article a{color:var(--saf-link)}`);
  if (d.customCss) rules.push(d.customCss);

  return `:root{${vars.join(";")}}\n${rules.join("\n")}`.trim();
}
